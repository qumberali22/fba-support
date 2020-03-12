class Api::V2::CompaniesController < ActionController::API
  before_action :authenticate_user!

  def create
    @company = Company.create(company_params)
    if @company.save
      current_user.update(company_id: @company.id)
      response = {
        success: true,
        company: @company
      }
    else
      response = {
        success: false,
        message: @company.errors.full_messages
      }
    end
    render json: response.as_json(
      methods: :addresses
    )
  end

  def update
    @company = Company.find_by(id: params[:id])
    
    puts '************'
    # puts company_params
    puts params[:id]
    puts '************'

    if @company && @company.update(company_params)
      response = {
        success: true,
        company: @company
      }
    else
      response = {
        success: false,
        message: @company.errors.full_messages
      }
    end
    render json: response.as_json(
      methods: :addresses
    )
  end

  def show
    render json: {
      company: current_user.company.as_json(
        methods: :addresses
      )
    }
  end

  def my_company
    render json: {
      company: current_user.company.as_json(
        methods: :addresses
      )
    }
  end

  def destroy
    @company = Company.find_by(id: params[:id])
    @company.destroy
  end

  def company_params
    params.require(:company).permit(
      :id,
      :name,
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
