require 'sidekiq-status'

if Rails.env.production?
  Sidekiq.configure_client do |config|
    # config.redis = { url: ENV['REDISCLOUD_URL'] }
    config.redis = { url: "redis://127.0.0.1:6379" }
    Sidekiq::Status.configure_client_middleware config, expiration: 30.minutes
  end

  Sidekiq.configure_server do |config|
    # config.redis = { url: ENV['REDISCLOUD_URL'] }
    config.redis = { url: "redis://127.0.0.1:6379" }
    Sidekiq::Status.configure_server_middleware config, expiration: 30.minutes
    Sidekiq::Status.configure_client_middleware config, expiration: 30.minutes
  end
elsif Rails.env.development?
  Sidekiq.configure_client do |config|
    config.redis = { url: "redis://127.0.0.1:6379" }
    Sidekiq::Status.configure_client_middleware config, expiration: 30.minutes
  end

  Sidekiq.configure_server do |config|
    config.redis = { url: "redis://127.0.0.1:6379" }
    Sidekiq::Status.configure_server_middleware config, expiration: 30.minutes
    Sidekiq::Status.configure_client_middleware config, expiration: 30.minutes
  end
end
