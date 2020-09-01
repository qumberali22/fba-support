class Api::V2::DropShipsController < ActionController::API
  before_action :authenticate_user!

  def index
    per_page   = params[:per_page] || 10
    page_no   = params[:page_no] || 1
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    total_records = user.drop_ship_mappings.count
    render json: {status: true, message: "Added successfully!", total_records: total_records, drop_ship_mappings: user.drop_ship_mappings.page(page_no.to_i).per(per_page.to_i).as_json}, status: 200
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
