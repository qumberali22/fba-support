#todo remove the key info from this file and have env variable
#todo recreate new api keys when do that
if Rails.env == 'production'
	Rails.configuration.stripe = {
		:publishable_key => ENV["STRIPE_PUBLISHABLE_KEY"],
		:secret_key      => ENV["STRIPE_SECRET_KEY"]
	}
else
	Rails.configuration.stripe = {
		:publishable_key => ENV["STRIPE_PUBLISHABLE_KEY"],
		:secret_key      => ENV["STRIPE_SECRET_KEY"]
	}
	# Rails.configuration.stripe = {
	# 	:publishable_key => 'pk_live_Mott3u7ZlK34xlYDayFYSTp5',
	# 	:secret_key      => 'sk_live_yZeQMlfPun95UD9nIFUus4mZ'
	# }
end

Stripe.api_key = Rails.configuration.stripe[:secret_key]
