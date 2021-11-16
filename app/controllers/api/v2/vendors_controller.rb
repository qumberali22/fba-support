class Api::V2::VendorsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    @vendors = if current_user.admin?
                 Vendor.all
               else
                 current_user.vendors
               end

    @categories = VendorCategory.all
    filter_records
    sort_records

    render json: {
      success: true,
      vendors: @vendors.page(params[:page]).per(params[:per]).as_json(
        methods: %i[addresses total_pending_po_indices]
      ),
      total_records: @vendors.count,
      categories: @categories
    }
  end

  def show

  end

  def create
    @vendor = current_user.vendors.create(vendor_params)
    if @vendor.save
      response = {
        success: true,
        vendor: @vendor.as_json(
          methods: [:addresses]
        )
      }
    else
      response = {
        success: false,
        message: @vendor.errors.full_messages
      }
    end
    render json: response
  end

  def update
    @vendor = Vendor.find_by(id: params[:id])
    if @vendor.update(vendor_params)
      response = {
        success: true,
        vendor: @vendor.as_json(
          methods: [:addresses]
        )
      }
    else
      response = {
        success: false,
        message: @vendor.errors.full_messages
      }
    end
    render json: response
  end

  def destroy
    @vendor = Vendor.find_by(id: params[:id])

    if @vendor.deleteable?
      @vendor.destroy
      response = {
        success: true,
        vendor: @vendor
      }
    else
      response = {
        success: false,
        message: "This vendor contains data for POs so it cannot be deleted!"
      }
    end

    render json: response
  end

  def vendor_categories
    @categories = VendorCategory.all
    render json: {
      categories: @categories
    }
  end

  def checking_po_code
    vendor = Vendor.find(params[:id])
    ((render json: {success: false, message: "Vendor does not exist!"}, status: 404);return) unless vendor
    pending_po_index = PendingPoIndex.find_by_po_code(params[:po_code]) || PendingPoIndex.find_by_po_name(params[:po_code])
    ((render json: {success: true, tag: "New PO"}, status: 200);return) unless pending_po_index

    if pending_po_index && pending_po_index.vendor.id != vendor.id
      ((render json: {success: false, tag: "Existing PO:", message: "This PO # belongs to different vendor, you can only add to existing pending PO of same vendor"}, status: 422);return)
    else
      ((render json: {success: true, tag: "Existing PO"}, status: 200);return)
    end
  end

  private

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor]);
    params.require(:vendor).permit(
      :name,
      :account_number,
      :contact,
      :account_status,
      :title,
      :phone,
      :email,
      :website,
      :dropship,
      :crossdock,
      :login,
      :password,
      :ref_name,
      :ref_title,
      :ref_email,
      :ref_fax,
      :ref_phone,
      :leadtime_min,
      :leadtime_max,
      :vendor_note,
      :amazon_category,
      :vendor_category_id,
      :supplier_prefix,
      :user_id,
      :po_name,
      addresses_attributes: [
        :id,
        :title,
        :address_line_1,
        :address_line_2,
        :city,
        :zipcode,
        :state_or_province,
        :country,
        :default_address,
        :_destroy
      ]
    )
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0
    format_filters
    filters.each do |filter|
      @vendors = @vendors.where("lower(name) LIKE :search_term", search_term: "%#{filter[:value].downcase}%") if (filter[:field] == "keyword" and filter[:value].present?)
      @vendors = @vendors.where(account_status: filter[:value]) if (filter[:field] == "account_status" and filter[:value].present?)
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

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_invoies sortOptions

    if order_string != ''
      @vendors = @vendors.order(order_string)
    end
  end
end
