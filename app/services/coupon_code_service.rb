class CouponCodeService

  def apply_copen_code(user, coupon_code)
    begin
      stripe_coupon = Stripe::Coupon.retrieve(coupon_code)
      return { success: false, message: "Invalid Coupon!" } unless stripe_coupon.valid
      unless user.coupon_code.present?
        return { success: false, message: "Somethig went wrong. Please contact us!" } if user.stripe_subscription_id.blank?
        current_subscription = Stripe::Subscription.update(user.stripe_subscription_id, {coupon: stripe_coupon.id})
        user.update(coupon_code: stripe_coupon.id)
        return  { success: true, message: 'Coupone applied successfully!', coupon: stripe_coupon.id }
      end

      old_coupon = Stripe::Coupon.retrieve(user.coupon_code)
      return { success: false, message: "You already have applied a coupon code!" } if old_coupon.valid
      user.update(coupon_code: stripe_coupon.id)
      { success: true, message: 'Coupone applied successfully!', coupon: stripe_coupon.id }
    rescue => e
      { success: false, message: "Invalid Coupon!"}
    end
  end

end
