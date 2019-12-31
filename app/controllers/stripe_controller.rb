class StripeController < ApplicationController
  include ActionView::Helpers::DateHelper

  protect_from_forgery with: :null_session
  before_action :authenticate_user!, except: :webhooks
  skip_before_action :check_mws_keys

  def webhooks
    begin
      user = User.find_by(stripe_id: params["data"]["object"]["customer"])
      event = params["type"]
      if event.include?("subscription.created")
        user.update(valid_subscription: true)
      elsif event.include?("subscription.deleted")
        user.update(valid_subscription: false)
        UserMailer.subscription_ended(user).deliver_now
      elsif event.include?("subscription.trial_will_end")
        UserMailer.trial_ending_soon(user).deliver_now
      elsif event.include?("invoice.payment_succeeded")
        invoice_path = params["data"]["object"]["invoice_pdf"]
        invoice_from = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["start"].to_s,'%s')
        invoice_to = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["end"].to_s,'%s')
        UserMailer.payment_success_for_subscription(user, invoice_path, invoice_from, invoice_to).deliver_now
        user.update(valid_subscription: true)
      elsif event.include?("invoice.payment_failed")
        invoice_from = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["start"].to_s,'%s')
        invoice_to = DateTime.strptime(params["data"]["object"]["lines"]["data"][0]["period"]["end"].to_s,'%s')
        user.update(valid_subscription: false)
        UserMailer.payment_failure_for_subscription(user, invoice_from, invoice_to).deliver_now
      elsif event.include?("invoice.payment_action_required")
        UserMailer.payment_action_required(user).deliver_now
      elsif event.include?("customer.subscription.updated")
        UserMailer.subscription_updated(user).deliver_now
      end
    rescue => e
    end
    render json: { status: 200, message: "Webhook Successfull!" }
  end

  def manage_subscription
    redirect_to profile_path
  end

  def get_subscription
    current_subscription = SubscriptionPlansManagementService.new(current_user).get_subscription
    render json: current_subscription
  end

  def resubscribe
    current_subscription = SubscriptionPlansManagementService.new(current_user).generate_subscription(true)
    redirect_to react_payments_path, flash: {
      notice: current_subscription[:message]
    }
  end

  def cancel_subscription
    current_subscription = SubscriptionPlansManagementService.new(current_user).cancel_subscription
    if current_subscription[:status] == 401
      current_user.update(stripe_subscription_id: nil)
      redirect_to react_payments_path, flash: {
        notice: "No valid subscription found! Please subscribe again!"
      }
    else
      redirect_to react_payments_path, flash: {
        error: "Your subscription will be cancelled on #{current_subscription[:cancel_at].strftime("%d-%B-%Y")}!, you still have #{distance_of_time_in_words(current_subscription[:cancel_at], Time.now)} left!"
      }
    end
  end

  def invoices
    invoices = SubscriptionPlansManagementService.new(current_user).all_invoices(params[:after], params[:per])
    invoices_array = SubscriptionPlansManagementService.generate_invoices_hash invoices.data
    render json: {invoices: invoices_array, has_more: invoices.has_more}
  end

  def invoice_by_id
    invoice = SubscriptionPlansManagementService.new(current_user).invoice_by_id(params[:id])
    formatted_invoice = SubscriptionPlansManagementService.generate_invoices_hash [invoice]
    render json: formatted_invoice
  end


end
