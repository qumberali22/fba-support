# frozen_string_literal: true

# Contact api/v2/controller
class Api::V2::ContactsController < ActionController::API
  respond_to :json
  def visitor
    @visitor = Visitor.new(visitor_params)
    if @visitor.save
      message = 'Added Successfully!'
      status = true
    else
      message = @visitor.errors.full_messages.join(',')
      status = false
    end
    render json: { 'status': status, 'message': message }
  end

  def information
    @contact_information = ContactInformation.new(contact_information_params)
    if @contact_information.save
      UserMailer.send_contact_information(@contact_information).deliver_now
      message = 'Information sent successfully'
      status = true
    else
      message = @contact_information.errors.full_messages.join(', ')
      status = false
    end
    render json: { 'status': status, 'message': message }
  end

  private

  def visitor_params
    params.require(:visitor).permit(:user_name, :email)
  end

  def contact_information_params
    params.require(:contact_information).permit(:name, :email, :message)
  end
end
