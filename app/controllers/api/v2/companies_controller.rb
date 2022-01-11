class Api::V2::CompaniesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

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

  def presigned_url
    Aws.config[:s3] = {
      region: 'us-west-1',
      credentials: Aws::Credentials.new(
        ENV['AWS_ACCESS_KEY_ID'],
        ENV['AWS_SECRET_ACCESS_KEY']),
        retry_limit: 0
      }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)

    amz_params = {
      bucket: ENV["AWS_BUCKET_FOR_DISTRO_LOGOS"],
      key: params[:file_name],
      content_type: params[:content_type],
      acl: 'public-read',
      expires_in: 86400,
    }

    url = presigner.presigned_url(:put_object, amz_params)
    render json: {
      url: url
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
      :distribution_logo,
      :distribution_name,
      :logo,
      addresses_attributes: [
        :id,
        :addressable_type,
        :addressable_id,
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
