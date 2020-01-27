class Api::V2::VendorsController < ActionController::API
  before_action :authenticate_user! unless Rails.env.development?
  def index
    @vendors = if current_user.admin?
                 Vendor.all
               else
                 current_user.vendors
               end

  @categories = VendorCategory.all

    render json: {
      success: true,
      vendors: @vendors.page(params[:page]).per(params[:per]).as_json(
        methods: [:addresses]
      ),
      total_records: @vendors.count,
      categories: @categories
    }
  end

  def show

  end

  def create
    @vendor = Vendor.create(vendor_params)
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

  private

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor]);
    params.require(:vendor).permit(
      :name,
      :account_number,
      :contact,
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
      :leadtime,
      :vendor_category_id,
      :supplier_prefix,
      :user_id,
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
end
