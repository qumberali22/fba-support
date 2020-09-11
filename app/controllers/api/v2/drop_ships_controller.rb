class Api::V2::DropShipsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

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
    columns = [:user_id, :site_name, :site_identifier, :amazon_identifier]
    values = []
    csv_rows.each do |row|
      values << [
        user.id,
        row["site_name"],
        row["site_identifier"],
        row["amazon_identifier"]
      ]
    end
    DropShipMapping.import(columns, values, on_duplicate_key_ignore: true)
    render json: {status: true, message: "Added successfully!"}, status: 200
  end

end
