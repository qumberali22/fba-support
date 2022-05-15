require_relative 'boot'
require 'rails/all'
require 'yaml'

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module Angle
  class Application < Rails::Application
    config.before_configuration do
        env_file = File.join(Rails.root, 'config', 'local_env.yml')
        YAML.load(File.open(env_file)).each do |key, value|
            ENV[key.to_s] = value
        end if File.exists?(env_file)
    end

    config.action_dispatch.default_headers = {
      'Access-Control-Allow-Origin' => '*',
      'Access-Control-Request-Method' => 'GET, PATCH, PUT, POST, OPTIONS, DELETE',
      'Access-Control-Allow-Headers:' => 'Origin, X-Requested-With, Content-Type, Accept'
  }

    # Settings in config/environments/* take precedence over those specified here.
    # Application configuration should go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded.
    # config.session_store :cookie_store, key: "_fba_support_session_#{Rails.env}"
    # config.middleware.use ActionDispatch::Cookies # Required for all session management
    # config.middleware.use ActionDispatch::Session::CookieStore, config.session_options

    config.action_mailer.default_url_options = { host: 'www.fba.support' }

    # Set Time.zone default to the specified zone and make Active Record auto-convert to this zone.
    # Run "rake -D time" for a list of tasks for finding time zone names. Default is UTC.

    # Custom directories with classes and modules you want to be autoloadable.
    config.autoload_paths += %W(#{config.root}/lib)

    # The default locale is :en and all translations from config/locales/*.rb,yml are auto loaded.
    # config.i18n.load_path += Dir[Rails.root.join('my', 'locales', '*.{rb,yml}').to_s]
    # config.i18n.default_locale = :de

    # setup bower components folder for lookup
    config.assets.paths << Rails.root.join('vendor', 'assets', 'bower_components', 'lib')

    config.assets.paths << Rails.root.join('app', 'assets', 'videos')

    # fonts
    config.assets.precompile << /\.(?:svg|eot|woff|ttf)$/
    # images
    config.assets.precompile << /\.(?:png|jpg)$/
    # precompile vendor assets
    config.assets.precompile += %w( base.js )
    config.assets.precompile += %w( base.css )
    # precompile themes
    config.assets.precompile += [
                                    'wraith/themes/theme-a.css',
                                 # 'angle/themes/theme-b.css',
                                 # 'angle/themes/theme-c.css',
                                 # 'angle/themes/theme-d.css',
                                 # 'wraith/themes/theme-e.css'
                                 # 'angle/themes/theme-f.css',
                                 # 'angle/themes/theme-g.css',
                                 # 'angle/themes/theme-h.css'
                                ]
    # Controller assets
    config.assets.precompile += [
                                 # Scripts
                                 'charts.js',
                                 'dashboard.js',
                                 'documentation.js',
                                 'elements.js',
                                 'extras.js',
                                 'forms.js',
                                 'maps.js',
                                 'multilevel.js',
                                 'pages.js',
                                 'tables.js',
                                 'widgets.js',
                                 'blog.js',
                                 'ecommerce.js',
                                 'forum.js',
                                 'file_uploads.js',
                                 'api/v2/vendor_items.js',
                                 #added
                                 'users.js',
                                 'companies.js',
                                 'skynets.js',
                                 'home.js',
                                 'vendoritems.js',
                                 'vendors.js',
                                 'pull_inventories.js',
                                 'po.js',
                                 'seller_skus.js',
                                 'pos.js',
                                 'pending_pos.js',
                                 'pending_po_indices.js',
                                 'outbound_shipments.js',
                                 'inbound_shipments.js',
                                 'transport_plans.js',
                                 'customer_invoices.js',
                                 'warehouse_vendors.js',
                                 'invoices.js',
                                 'ship_cus_invoices.js',
                                 'toastr.js',
                                 # Stylesheets
                                 'charts.css',
                                 'dashboard.css',
                                 'documentation.css',
                                 'elements.css',
                                 'extras.css',
                                 'forms.css',
                                 'maps.css',
                                 'multilevel.css',
                                 'pages.css',
                                 'tables.css',
                                 'widgets.css',
                                 'blog.css',
                                 'ecommerce.css',
                                 'forum.css',
                                 'home.css',
                                 'subscriptions.css',
                                 #added
                                 'skynets.css',
                                 'transport_plans.css',
                                 'vendoritems.css',
                                 'companies.css',
                                 'vendors.css',
                                 'users.css',
                                 'users/registrations.css',
                                 'users/sessions.css',
                                 'users/passwords.css',
                                 'pull_inventories.css',
                                 'po.css',
                                 'seller_skus.css',
                                 'pos.css',
                                 'pending_pos.css',
                                 'pending_po_indices.css',
                                 'outbound_shipments.css',
                                 'inbound_shipments.css',
                                 'customer_invoices.css',
                                 'warehouse_vendors.css',
                                 'invoices.css',
                                 'file_uploads.css',
                                 'api/v2/vendor_items.css',
                                 'home-new.css',
                                 'home-stylesheet.css',
                                 'toastr.css'
                                ]


  end
end

module RailsHerokuSendgrid
  class Application < Rails::Application
    # Settings in config/environments/* take precedence over those specified here.
    # Application configuration should go into files in config/initializers
    # -- all .rb files in that directory are automatically loaded.
  end
end
