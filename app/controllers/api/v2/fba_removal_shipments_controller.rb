class Api::V2::FbaRemovalShipmentsController < ActionController::API
  before_action :authenticate_user!
  before_action :check_authorise_user, only: [:update, :by_tracking_id, :presigned_urls]

  def get_records
    if current_user.is_warehouse
      @fba_removal_shipments = FbaRemovalShipment.all.joins(:seller_sku)
    else
      @fba_removal_shipments = current_user.fba_removal_shipments.joins(:seller_sku)
    end

    filter_records
    sort_records
    total = @fba_removal_shipments.count
    @fba_removal_shipments = @fba_removal_shipments.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10).joins(seller_sku: :user)
    render json: {
      total: total,
      items: @fba_removal_shipments.as_json(current_user: current_user, include: {seller_sku: {include: {user: {methods: :full_name}}}})
    }
  end

  def show
    @fba_removal_shipment = FbaRemovalShipment.where(tracking_number: params[:id])

    render json: {
      removal_shipment: @fba_removal_shipment.as_json(current_user: current_user)
    }
  end

  def update
    @removal_shipment = FbaRemovalShipment.find(params[:id])
    if @removal_shipment.update(fba_removal_shipment_params)
      @removal_shipment.update_invoice(current_user)
      response = {success: true, message: 'Updated Successfully!', status: 200}
    else
      response = {success: false, message: @removal_shipment.errors.full_messages, status: 400}
    end
    render json: response
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @fba_removal_shipments = @fba_removal_shipments.where('lower(seller_skus.fnsku) LIKE :search_term OR lower(seller_skus.sku) LIKE :search_term OR lower(tracking_number) LIKE :search_term OR lower(order_id) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
      @fba_removal_shipments = @fba_removal_shipments.where(user_id: filter[:value]) if filter[:field] == "user_id" and filter[:value].present?
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.empty?

    order_string = '';
    sortOptions.each do |key, value|
      if key.downcase.include? "full_name"
        order_string += "users.first_name,   users.last_name #{value.upcase}";
      elsif key.downcase.include? "seller_sku."
        order_string += "seller_skus.#{key.split('.')[-1]} #{value.upcase}";
      else
        order_string += "#{key} #{value.upcase}";
      end
    end

    if order_string != ''
      @fba_removal_shipments = @fba_removal_shipments.order(order_string)
    end
  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def presigned_urls
    params[:file_list] = JSON.parse(params[:file_list])
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:file_list].blank?
    render json: {
      urls: FbaRemovalShipment.generate_presigned_urls(current_user, params)
    }
  end

  def by_tracking_id
    @fba_removal_shipments = FbaRemovalShipment.where("tracking_number LIKE ?", "%#{params[:tracking_id]}%")
    render json: {
      removal_shipments: @fba_removal_shipments.as_json(current_user: current_user)
    }
  end

  def check_authorise_user
    ((render json: {success: false, message: 'User is not Authorised for this action!'}, status: 401);return) unless current_user.admin?
  end

  private

  def fba_removal_shipment_params
    params[:fba_removal_shipment] = JSON.parse(params[:fba_removal_shipment])
    params.require(:fba_removal_shipment).permit(
      :received_quantity,
      :sellable_quantity,
      :unsellable_quantity,
      :user_note,
      rs_images_attributes: [
        :id,
        :name,
        :url,
        :_destroy
      ]
    )
  end

end
