Warden::JWTAuth.configure do |config|
  config.secret = ENV['jwt_secret_key']
  config.dispatch_requests = [
    ['POST', %r{^/users/sign_in$}]
  ]
  config.revocation_requests = [
    ['DELETE', %r{^/users/sign_out$}]
  ]
end