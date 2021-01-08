class StripeController < ApplicationController
  include ActionView::Helpers::DateHelper

  protect_from_forgery with: :null_session
  before_action :authenticate_user!, except: [:webhooks, :check_valid_coupon]
  skip_before_action :check_mws_keys, :check_basic_plan
  skip_before_action :check_company, only: [:get_subscription]

  def webhooks
    begin
      SubscriptionPlansManagementService.manage_webhooks params
    rescue => e
    end
    render json: { message: "Webhook Successfull!" }, status: 200
  end

  def manage_subscription
    redirect_to profile_path
  end

  def get_subscription
    current_subscription = SubscriptionPlansManagementService.new(current_user).get_subscription
    if current_user.company
      render json: current_subscription
    else
      render json: {status: 400, error: "Company is missing!"}
    end
  end

  def resubscribe
    render json: { success: true }

    # cards = Stripe::Customer.list_sources(current_user.stripe_id)
    # if cards.data.length == 0
    #   redirect_to react_payments_path, flash: {
    #     error: "Please add a valid payment information to re-subscribe"
    #   }
    #   return
    # else
    #   current_subscription = SubscriptionPlansManagementService.new(current_user).generate_subscription(true)
    #   message = current_user.valid_subscription ? current_subscription[:message] : "Seems like you have a pending Invoice to be paid, pleae update your payment information to proceed!"
    #   redirect_to react_payments_path, flash: {
    #     notice: message
    #   }
    # end
  end

  def cancel_subscription
    render json: { success: true }

    # current_subscription = SubscriptionPlansManagementService.new(current_user).cancel_subscription
    # if current_subscription[:status] == 401
    #   current_user.update(stripe_subscription_id: nil)
    #   redirect_to react_payments_path, flash: {
    #     notice: "No valid subscription found! Please subscribe again!"
    #   }
    # else
    #   redirect_to react_payments_path, flash: {
    #     error: "Your subscription will be cancelled on #{current_subscription[:cancel_at].strftime("%d-%B-%Y")}!, you still have #{distance_of_time_in_words(current_subscription[:cancel_at], Time.now)} left!"
    #   }
    # end
  end

  def invoices
    invoices = current_user.subscription_invoices.page(params[:page]).per(params[:per])
    render json: {invoices: invoices.as_json, total: current_user.subscription_invoices.count}
  end

  def invoice_by_id
    invoice = current_user.subscription_invoices.find_by(id: params[:id])
    render json: invoice.as_json
  end

  def retry_invoice
    render json: { success: true }

    # recent_unpaid_invoice = current_user.recent_unpaid_invoice
    # stripe_invoice = Stripe::Invoice.retrieve(recent_unpaid_invoice.stripe_id)
    # if recent_unpaid_invoice.unpaid? || !(stripe_invoice.paid)
    #   response = SubscriptionPlansManagementService.new(current_user).retry_payment(stripe_invoice.id)
    #   flash[:notice] = response[:message]
    # else
    #   flash[:notice] = "Invoice Paid!"
    # end
    # redirect_to react_payments_path
  end

  def check_valid_coupon
    render json: { success: true }

    # coupon_code = params[:coupon_code]
    # begin
    #   stripe_coupon = Stripe::Coupon.retrieve(coupon_code)
    #   if stripe_coupon.valid
    #     render json: {
    #       success: true,
    #       coupon: stripe_coupon
    #     }
    #   else
    #     render json: {
    #       success: false,
    #       message: "Coupon not valid!"
    #     }
    #   end
    # rescue => e
    #   render json: {
    #     success: false,
    #     message: "Coupon not found!"
    #   }
    # end
  end

  def check_valid_coupon_for_user
    render json: { success: true }

    # ((render json: { success: false, message: "Coupon is empty!"}, status: 422);return) unless params[:coupon_code].present?
    # response = CouponCodeService.new.apply_copen_code(current_user, params[:coupon_code])
    # render json: response, status: response[:success] ? 200 : 422
  end
end
