class UserMailer < ApplicationMailer
  default from: 'info@fba.support'
  ADMIN_EMAIL = "steven@fba.support"

  def welcome_email(email, message)
    @email = email
    @message = message
    # @url = 'www.fba.support/skynets/new'
    @url = 'fba.support/skynets/new'
    mail(to: get_to_address(@email), subject: @message)
  end

  def receive(email)
    page = Page.find_by(address: email.to.first)
    page.emails.create(
      subject: email.subject,
      body: email.body
    )

    if email.has_attachments?
      email.attachments.each do |attachment|
        page.attachments.create({
          file: attachment,
          description: email.subject
        })
      end
    end
  end

  def registration_confirmation(user)
    recipients  get_to_address(user.email)
    from        "webmaster@example.com"
    subject     "Thank you for Registering"
    body        :user => user
  end

  def contact_me(message)
    @body = message.body
    mail to: get_to_address(ADMIN_EMAIL), from: message.email, 'Reply-to': message.email, subject: "FBA.Support question from " + message.name
  end



  def send_skynetnotification(user, skynet)
    @url = skynet.outputfileurl
    @status = skynet.skynet_status.name
    @message = "FBA.Support file processing is done."
    # mail to: user.email, from:  "kam@fba.support", 'Reply-to': ADMIN_EMAIL, subject: "FBA.Support file processing is done."
    mail(to: get_to_address(user.email), subject: @message)
  end

  def send_signin_notification(email)
    attachments.inline['logo.png'] = File.read(Rails.root.join('app/assets/images/back/logo.png'))
    @url = "https://calendly.com/fba-steve"
    @message = "FBA.Support"
    # mail to: email, from:  "Steven Rozen<#{ADMIN_EMAIL}>", 'Reply-to': ADMIN_EMAIL, subject: "FBA.Support"
    mail(to: get_to_address(email), subject: @message)
  end

  def send_welcome_email(email)
    attachments.inline['logo.png'] = File.read(Rails.root.join('app/assets/images/back/logo.png'))
    # mail to: email, from:  "Steven Rozen<#{ADMIN_EMAIL}>", 'Reply-to': ADMIN_EMAIL, subject: "Your Account is ready for USE! Start selling Wholesale Today!"
    @message = "Your Account is ready for USE! Start selling Wholesale Today!"
    mail(to: get_to_address(email), subject: @message)
  end

  def send_invoice(email, pdf)
    attachments.inline['Invoice.pdf'] = pdf
    @message = "Invoice is sent from FBA.Support"
    mail(to: get_to_address(email), subject: @message)
  end

  def send_error_message(email, action_request, message)
    @action_request = action_request
    @message = message
    mail(to: get_to_address(email), subject: "Action failed")
  end

  def send_shipment_invoice(user, shipment_invoice_name)
    attachments["#{shipment_invoice_name}.pdf"] = File.read(Rails.root + "public/invoices/#{shipment_invoice_name}.pdf")
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Shipment Invoice for #{@user.full_name}")
  end

  def send_invalid_card_notification(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Please Update your Card Details!")
  end

  def send_contact_information(contact_information)
    @contact_information = contact_information
    mail to: get_to_address(ADMIN_EMAIL), from: "info@fba.support", 'Reply-to': contact_information.email, subject: "FBA.Support question from #{contact_information.name}"
  end

  def password_reset_for_affiliate user
    @user = user
    @token = @user.send(:set_reset_password_token)
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Welcome to Affiliate Program!")
  end

  def trial_ending_soon(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Your trial is ending!")
  end

  def subscription_ended(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Subscription Ended!")
  end

  def trial_period_start(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Trial Period Starting!")
  end

  def payment_success_for_subscription(user, invoice_from, invoice_to)
    @user = user
    @invoice_from = invoice_from
    @invoice_to = invoice_to
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Subscription Payment Success!")
  end

  def payment_failure_for_subscription(user, invoice_from, invoice_to)
    @user = user
    @invoice_from = invoice_from
    @invoice_to = invoice_to
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Subscription Payment Failed!")
  end

  def payment_action_required(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Payment Action Required!")
  end

  def subscription_updated(user)
    @user = user
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Subscription Updated!")
  end

  def invoice_charged(user, amount, shipment_id, invoice_name)
    @user = user
    @amount = amount
    @shipment_id = shipment_id
    @invoice_name = invoice_name
    attachments.inline["logo.png"] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Invoice Payment Success!")
  end


  def shipment_invoice_failed(user, message, shipment_id)
    @user = user
    @message = message
    @shipment_id = shipment_id
    mail(to: get_to_address(@user.email), from: "info@fba.support", subject: "Invoice Payment Failed!")
  end

  def shipment_invoices_charg_stats(success_charged, failed_charged)
    @success_charged = success_charged
    @failed_charged = failed_charged
    mail(to: get_to_address("steven@fba.support"), cc: ["alam@fba.support", "mike@fba.support"], from: "info@fba.support", subject: "Invoice Payment Stats For #{Date.current.to_s}")
  end

  def shipment_invoice_approved(user, shipment_invoice, invoice_name)
    attachments["#{invoice_name}.pdf"] = File.read(Rails.root + "public/invoices/#{invoice_name}.pdf")
    @user = user
    @shipment_invoice = shipment_invoice
    mail(to: get_to_address(user.email),  from: "info@fba.support", subject: "Shipment Invoice Approved")
  end

  def get_to_address(emails)
    Rails.env == 'staging' ? ['asad.ur.rehman@qbatch.com', 'nayab.tahir@qbatch.com', 'usama.nasir@qbatch.com', 'qumber.ali@qbatch.com'] : emails
  end

end
