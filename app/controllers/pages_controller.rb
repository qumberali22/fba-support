class PagesController < ApplicationController
  skip_before_action :check_mws_keys, :check_company
  layout 'contact', only: [:contact_us, :card_information, :terms]

  def login
  end

  def register
  end

  def recover
  end

  def lock
  end

  # set another layout for a specific action
  def template
    render :layout => 'application'
  end

  def notfound
  end

  def error500
  end

  def maintenance
  end

  def contact_us
    @contact_information = ContactInformation.new
  end

  def send_contact_information
    @contact_information = ContactInformation.new(contact_information_params)
    if @contact_information.save
      UserMailer.send_contact_information(@contact_information).deliver_now
      redirect_to root_path
    else
      redirect_to contact_us_pages_path, flash: {error: @contact_information.errors.full_messages.join(", ")}
    end
  end

  def card_information

  end

  def terms

  end

  private

  def contact_information_params
    params.require(:contact_information).permit(:name, :email, :message)
  end
end
