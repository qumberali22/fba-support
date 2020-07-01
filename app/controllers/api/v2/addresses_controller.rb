class Api::V2::AddressesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index

  end

  def vendor_addresses
    @vendor = Vendor.find_by(id: params[:id])
    render json: {
      status: 200,
      addresses: @vendor.addresses,
    }
  end

  def company_addresses
    @company = Company.find_by(id: params[:id])
    if @company
      affiliate_manager_addresses = Address.where(id: current_user.affiliate_manager&.company&.addresses&.ids)
      response = {
        status: 200,
        addresses: Address.where(id: [@company.addresses.ids, Address.owner_addresses.ids, current_user.affiliate_manager_company.try(:addresses).try(:ids)].flatten).as_json(ids: affiliate_manager_addresses.ids),
      }
    else
      response = {
        status: 401,
        message: "No Company found! Please add your company details!",
      }
    end
    render json: response
  end

  def create_company_address
    @company = Company.find_by(id: params[:id])
    response = generate_from_class @company
    render json: response
  end

  def create_vendor_address
    @vendor = Vendor.find_by(id: params[:id])
    response = generate_from_class @vendor
    render json: response
  end

  def destroy
    address = Address.find_by(id: params[:id])
    address.destroy
    render json: {
      success: true,
      address: address
    }
  end

  def set_default
    address = Address.find_by(id: params[:id])
    address.update(default_address: true)
    render json: {
      success: true,
      address: address
    }
  end

  def assign_company
    @company = Company.find_or_create_by(name: params[:company_name])
    @user = User.find_by(id: params[:user_id])
    if @user
      @user.update(company_id: @company.id)
      render json: {
        success: true,
        message: "Company assigned to #{@user.email}",
        company: @company
      }
    else
      render json: {
        success: false,
        message: "No user found",
      }
    end
  end

  private

  def addresses_params
    params[:address] = JSON.parse(params[:address])
    params.require(:address).permit(
      :title,
      :address_line_1,
      :address_line_2,
      :city,
      :zipcode,
      :state_or_province,
      :country,
      :default_address
    )
  end

  def generate_from_class obj
    return {
      status: 401,
      message: "Object not found"
    } if obj.nil?
    address = obj.addresses.create(addresses_params)
    if address.update(default_address: true)
      response = {
        status: 200,
        message: "Address Created Successfully",
        address: address
      }
    else
      response = {
        status: 422,
        messages: address.errors.full_messages
      }
    end
    response
  end
end
