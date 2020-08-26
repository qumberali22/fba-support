class Api::V2::DropShipsController < ActionController::API
  before_action :authenticate_user!

  def index
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    render json: {status: true, message: "Added successfully!", drop_ship_mappings: user.drop_ship_mappings.as_json}, status: 200
  end

  def create
    ((render json: {status: false, message: "Invalid file."}, status: 422);return) unless params[:file_path]
    csv_rows = JSON.parse open(URI.escape(params[:file_path])) {|f| f.read }
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    csv_rows.each do |row|
      user.drop_ship_mappings.where(site_name: row["site_name"], site_identifier: row["site_identifier"], amazon_identifier: row["amazon_identifier"]).first_or_create
    end
    render json: {status: true, message: "Added successfully!"}, status: 200
  end

end
