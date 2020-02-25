class Api::V2::CompaniesController < ActionController::API

  def create

  end

  def update

  end

  def show

  end

  def company_params
    params[:address] = JSON.parse(params[:address])
    params.require(:company).permit(
      :name,
      :address_line_1,
      :address_line_2,
      :city,
      :zipcode,
      :state_or_province,
      :country,
      :default_address
    )
  end
end
