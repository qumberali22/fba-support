class Api::V2::VendorAsinsController < ActionController::API
  before_action :authenticate_user!, except: [:fetch_dimensions, :update_dimensions]
  impersonates :user

  def update_distro_cost
    vendorasin = Vendorasin.find_by(id: params[:id])
    ((render json: {success: false, message: 'Invalid Asin ID!'}, status: 422);return) if vendorasin.blank?
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if [params[:cost], params[:order_id]].any?(&:blank?)
    asin_with_cost = vendorasin.asin_with_costs.where(order_id: params[:order_id]).first_or_create
    asin_with_cost.update(cost: params[:cost])
    render json: {status: true, message: 'Updated Successfully!', asin_with_cost: asin_with_cost}, status: 200
  end

  def fetch_dimensions
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['asin'].blank?
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      user = User.find_by(email: email) if email.present?
      ((render json: { success: false, message: 'Unauthorized! Invalid Auth Token' }, status: 422);return) if user.nil?
      vendorasin = Vendorasin.find_by(asin: params['asin'])
      ((render json: { success: false, message: 'ASIN not found in database!' }, status: 422);return) if vendorasin.nil?

      (render json: { success: true, email: email, asin: params['asin'], dimensions: {
        item_length: vendorasin.packagelength.to_f,
        item_width: vendorasin.packagewidth.to_f,
        item_height: vendorasin.packageheight.to_f,
        item_weight: vendorasin.packageweight.to_f
      } }, status: 200)
    rescue StandardError => e
      ((render json: { success: false, message: "An error occured! #{e.class.to_s}" }, status: 422);return)
    end
  end

  def update_dimensions
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['asin'].blank? || params['dimensions'].blank?
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      user = User.find_by(email: email) if email.present?
      ((render json: { success: false, message: 'Unauthorized! Invalid Auth Token' }, status: 422);return) if user.nil?
      vendorasin = Vendorasin.find_by(asin: params['asin'])
      vendorasin.update(vendor_asins_params)
      ((render json: { success: true}, status: 200);return)
    rescue => e
      ((render json: {success: false, message: "An error occured! #{e.class.to_s}"}, status: 422);return)
    end
  end

  def update_dimensions_drop_ship
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['sku'].blank? || params['dimensions'].blank?
    vendorasin = Vendorasin.joins(:seller_skus).find_by(seller_skus: { sku: params['sku'] })
    ((render json: { success: false, message: "Product doesn't exist in inventory!" }, status: 422);return) if vendorasin.blank? 
    params[:dimensions] = JSON.parse(params[:dimensions])
    vendorasin.update(vendor_asins_params)
    ((render json: { success: true, message: "Updated Successfully"}, status: 200);return)
  end

  private
  def vendor_asins_params
    params.require(:dimensions).permit(:packageheight, :packagelength, :packageweight, :packagewidth)
  end
end
