Rails.application.routes.draw do

  mount Rswag::Ui::Engine => '/api-docs'
  mount Rswag::Api::Engine => '/api-docs'

  resources :user_table_sessions
  resources :file_uploads

  resource :threepl, controller: :threepl do
    member do
      post :visitor
    end
  end

  resources :warehouse_vendors do
    collection do
      post :load_warehouse_vendor
      post :update_fields
      get :list
    end
  end
  resources :customer_invoices do
    member do
      get :print
    end
    collection do
      post :generate_invoice
    end
  end
  resources :invoices, only: %i[index show] do
    collection do
      post :list
      post  :updateitem
      post  :set_invoice
    end
  end
  resources :inbound_shipments do
    collection do
      get :create_from_plan
      get :getshipmentofstage
      get :additemfromstage
      get :removeitem
    end
    member do
      get :sync_missing_weights
      get :reset_transport_plan
      get :sync_transport_plan
      get :void_transport_plan
      get :mark_as_shipped
      get :send_invoice
      post :add_invoice
      post :update_invoice_charges
      post :upload_bill_of_lading
      delete :delete_from_amazon
      post :generate_shipment_invoice
    end
  end
  resources :mws_orders
  resources :user_market_places
  resources :mws_report_requests
  resources :seller_skus do
    collection do
      get :download_valid_skus, defaults: { format: :csv }
    end
  end
  resources :auth do
    collection do
      get :login
      get '/selling-partner', to: 'auth#selling_partner'
    end
  end
  get '/sellerskus/load' => 'seller_skus#load'

  resources :pull_inventories
  resources :skynets
  resources :users, only: %i[generate_link generate_link_for_bqool] do
    collection do
      get :generate_link
      get :generate_link_for_bqool
    end
    member do
      get :file_for_repricer
    end
  end
  resources :vendors do
    member do
      get :supplier
    end
  end
  resources :vendor_categories
  resources :vendoritems do
    collection do
      get :getvendoritem
      post :check_sku
    end
  end
  resources :subscriptions
  resources :pos
  resources :pending_pos do
    collection do
      get :list_pending
      post :complete
      post :receive
      get :recreate_sku
      get :remove_sku
      get :check_sku
      get :list_options
      get :list_all_po
      post  :updateitem
      post  :cancel
    end
  end
  resources :pending_po_indices do
    collection do
      get :loadsummary
      get :list
      post :updateitem
      post :update_name_for_user
    end
  end

  resources :ship_cus_invoices do
    collection do
      get :load_invoices
      post :updateitem
    end
    member do
      get :send_invoice
    end
  end
  devise_for :users, defaults: { format: :json }, controllers: {
    sessions: 'users/sessions',
    registrations: 'users/registrations',
    passwords: 'users/passwords',
    confirmations: 'users/confirmations'
  }

  resources :users, only: %i[edit update create new destroy] do
    collection do
      post :update_warehouse
    end
  end
  get '/profile' => 'users#profile'

  get '/plans' => 'subscriptions#plans'
  get '/stripe_notification' => 'subscriptions#stripe_notification'
  post '/stripe_checkout' => 'subscriptions#stripe_checkout'
  post '/subscription_checkout' => 'subscriptions#subscription_checkout'
  get '/stripe_charge' => 'subscriptions#stripe_charge'
  get '/stripe_mini_charge' => 'subscriptions#stripe_mini_charge'
  post '/stripe_charge_check' => 'subscriptions#stripe_charge_check'

  get '/welcome' => 'subscriptions#welcome'

  resources :companies

  get '/' => 'home#index'
  root to: redirect('/')

  # view routes
  get '/userlist' => 'home#userlist'
  get '/widgets' => 'widgets#index'
  get '/documentation' => 'documentation#index'
  get 'dashboard/dashboard_buyer'
  get 'dashboard/dashboard_manager'
  get 'dashboard/dashboard_admin'
  get 'dashboard/dashboard_h'

  get '/download' => 'skynets#download'
  get '/skynets/history' => 'skynets#history'

  post '/skynets/uploadfile' => 'skynets#uploadfile'
  post 'updateskynetstatus' => 'skynets#updateskynetstatus'
  post 'insertskynet' => 'skynets#insertskynet'
  post 'importxml' => 'skynets#import_xml'
  post 'testxml' => 'skynets#testxml'
  post 'updatemissingasin' => 'skynets#updatemissingasin'

  require 'sidekiq/web'
  require 'sidekiq-status/web'

  # Sidekiq Basic Auth from routes on production environment
  Sidekiq::Web.use Rack::Auth::Basic do |username, password|
    ActiveSupport::SecurityUtils.secure_compare(::Digest::SHA256.hexdigest(username), ::Digest::SHA256.hexdigest(ENV["SIDEKIQ_AUTH_USERNAME"])) &
      ActiveSupport::SecurityUtils.secure_compare(::Digest::SHA256.hexdigest(password), ::Digest::SHA256.hexdigest(ENV["SIDEKIQ_AUTH_PASSWORD"]))
  end if Rails.env.production?

  mount Sidekiq::Web, at: '/sidekiq'

  post 'updatevendoritem' => 'vendoritems#updatevendoritem'
  post 'deletevendoritem' => 'vendoritems#deletevendoritem'
  post 'addvendoritem' => 'vendoritems#addvendoritem'

  get 'getprofitable' => 'vendoritems#getprofitable'

  namespace :api do
    get 'skynethisotry' => 'skynet#skynethisotry'
    get 'deleteskynet' => 'skynet#deleteskynet'
    get 'getitemlist' => 'vendoritem#getitemlist'
    post 'refreshitems' => 'vendoritem#refreshitems'
    get 'send_to_po' => 'vendoritem#send_to_po'
    namespace :v2 do
      resources :dashboard do 
        collection do
          get :users_dropdown_lists_for_dashbaord
          get :warehouses_dropdown_lists_for_dashbaord
          post :summary_for_dashboard
          post :panels_and_graphs_of_dashboard
        end
      end
      resources :contacts do
        collection do
          post :visitor
          get :information
        end
      end
      resources :packages, only: [:update]
      resources :feeds, only: [:create, :destroy] do
        collection do
          get :by_vendor
        end
        member do
          get :pos
        end
      end

      resources :stores do
        collection do
          post :add_walmart_store
          get :stores
        end
        member do
          get :authorization_for_marketplaces_using_sp_api
          post :add_market_places_for_store
        end
      end
      resources :seller_skus do
        collection do
          get :aggregate_records
          post :add_to_po
          get :vendors
          post :sync
          get :inventories_stats
          post :skip_from_calculation
          get :for_profit_calculation
        end
        member do
          get :get_vendor_items
          post :add_recent_vendor
          get :fulfillments
        end
      end
      resources :own_information do
        collection do
          get :ipi_storage_information
          post :update_ipi_limits_for_storage
        end
      end
      resources :fba_removal_shipments do
        collection do
          get '/by_tracking_id/:tracking_id' => 'fba_removal_shipments#by_tracking_id'
          post :presigned_urls
          get :get_records
          get :removals
          get :get_master_records
          get :show
          get :fulfilled
          get :check_valid_asin
          get :users
        end
        member do
          post :relist
          post :add_to_po
          post :generate_work_order
        end
      end

      resources :fba_removal_orders, only: [:index, :update] do
        collection do
          get :fulfilled
        end
        member do
          post :relist
          post :add_to_po
        end
      end

      resources :reports do
        collection do
          get :sales
          get :products
          get :sales_stats
          get :sales_data
          get :pending_pos_stats
          get :inbound_shipments_stats
          post :financial_event_updation
        end
      end

      resources :file_uploads do
        collection do
          get :presiged_url
          get :presigned_url_for_lister
          post :initiate_file_processing
          post :submit_walmart_file
          post :potential_matches
          get :get_user
          put :update_output_file_columns_in_user
        end
        member do
          get :processing
          get :errored
          get :processed
          post :retry_file_processing
          get :download_csv
        end
      end
      resources :vendor_items do
        member do
          post :wipe_clean
          get :profitable
        end
        collection do
          post :update_columns
        end
      end
      resources :vendor_asins do
        member do
          put :update_distro_cost
        end
        collection do
          post :fetch_dimensions
          put :update_dimensions
          put :update_dimensions_drop_ship
        end
      end
      resources :invoices do
        collection do
          get :users
          delete :remove_prep_fee
          get :user_invoices
          get :cities
          get :stats
          get :aggregate_records
          post :archive_all
        end
        member do
          post :manage_prep_fee
          post :email_invoice
          post :approve
          patch :update_bol_date
          post :update_invoice
        end
      end

      resources :miscellaneous_charges, only: %i[index update create destroy]

      resources :users do
        collection do
          get :logged_in_user
          post :add_vendor
          delete :remove_account
          get :all_users
          get :users_for_pending_po_indices
          post :add_lms_id
          get :referral_users
          post :walmart_active_accounts
        end
        member do
          post :impersonate
          put :add_credit
          get :credit_summary
          put :cc_info
          post :update_role_id_of_current_user
        end
      end
      resources :charges do
        member do
          get :by_user
        end
        collection do
          post :update_default_card
          post :create_customer
          post :update_customer
          post :add_card
          post :add_bank
          post :create_charge
          post :create_invoice_charge
          post :verify_invoice_charge
          post :verify_bank_account
          get :all_plans
          post :subscribe_to_plan
          delete :delete_card
          post :charge_subscription_manually
        end
      end
      resources :distro_charges do
        collection do
          post :add_card
          post :add_bank
          get :list_cards
          get :list_cards_and_banks
          post :create_charge
          post :mark_as_charged
          get :distro_history
          get :payment_status
          post :update_charge_amount
        end
      end
      resources :companies do
        collection do
          get :presigned_url
          get :my_company
        end
      end

      resources :plaid do
        collection do
          post :generate_access_token
          post :generate_bank_account
        end
      end

      get '/quickbooks_auth' => 'users#quickbooks_auth'
      get '/distro_quickbooks_auth' => 'users#distro_quickbooks_auth'
      get '/logistics_quickbooks_auth' => 'users#logistics_quickbooks_auth'
      get '/affiliate_quickbooks_auth' => 'users#affiliate_quickbooks_auth'

      post '/location_items/:id/relist' => 'locations#relist'
      post '/location_items/:id/add_to_po' => 'locations#add_to_po'
      put '/location_items/:id/update_storeditem_quantity' => 'locations#update_storeditem_quantity'
      post '/location_items/:id/generate_work_order' => 'locations#generate_work_order'
      get '/location_items/:id/check_sku' => 'locations#check_sku'
      resources :locations, only: [:index, :create, :update] do
        collection do
          get :stored_items_by_user
          get :stored_items
          get :users
          get :vendors
          get :get
          get :warehouses_by_user
        end
        member do
          delete :remove_items
          post :location_removal_request
          post :un_assing_location
          post :add_items_to_storage
        end
      end

      resources :location_items, only: [:index, :create, :update, :destroy]

      resources :storage_invoices do
        member do
          post :approve
          post :paid
        end
        collection do
          get :user_invoices
          get :users
        end
      end

      resources :affiliate_invoices do
        collection do
          get :user_invoices
          get :users
          post :regenerate_invoices
        end
      end

      resources :staging_inventories, only: [:index]

      resources :removal_invoices do
        member do
          post :approve
          post :paid
        end
        collection do
          get :user_invoices
          get :users
        end
      end

      resources :affiliates do
        collection do
          post :add_affiliates_to_manager
          post :remove_affiliates
          get :users_to_be_affiliated
          get :affiliate_managers
          get :all_users_of_affiliate
          get :all_affiliates
          get :affiliate_users
          patch :update_profit_percentage
          get :list_all_users
          get :presiged_url
          post :manager
          post :add_qb
          get :quickbook
          post :update_affiliate_address
          get :affiliate_address
        end
        member do
          get :by_user
          get :generate_csv_for_affiliates
          get :affiliate_manager_graph_data
        end
      end
      resources :pending_po_indices, only: [:index, :show, :update, :destroy] do
        collection do
          get :vendors
          post :upload_invoice
          get :download_recon_file
          get :download_recon_total_stat_file
          get :export_for_expiry_dates
          get :combined_data_of_pos
          get :incomplete
          get :companies
          post :marked_as_arrived
          get :pos
          get :items_after_approval
          get :items_before_approval
          get :presigned_url
          get :users
          get :po_data_stats
          get :receiving_users
          get :inventory_levels_summary
          get :units_arrived_in_not_recieved_info
          get :invoice_numbers
          patch :amount_adjsutment
          get :pending
        end
        member do
          post :send_email
          post :generate_labels_for_shipments
          get :check_labels_status
          post :upload_invoice_file
          delete :remove_cpo_invoice
          get :get_ppoi
          get :stats
          delete :remove_ppoi_from_order_id
          post :send_invoice_confirmation_email
          post :add_invoice_url
          get :payment_history
          patch :mark_as_hide
          get :pending_pos
          post :expected_delivery_at
        end
      end

      resources :pending_po_index_arriveds

      resources :combined_invoices
      resources :outbound_shipments, only: [:index, :destroy, :update] do
        collection do
          get :list_work_order
          get :get_box_information
          get :list_bagger
          get :users
          post :print_mix_2d_barcode
          put :update_remove_mix_2d_label_data
          post :presigned_urls
          get :pending_work_orders_of_items
        end
        member do
          get :get_bagger
          get :get_previous_address
          get :get_ship_plan_from_stage
          post :send_bagger
          post :create_ship_plan
          get :sku_exist_in_shipments
          get :get_2d_label
          get :print_fba_labels
          post :print_fba_labels_for_new_users
          get :reset_work_order
          put :remove_from_belt
          get :check_sku
          post :put_to_storage
        end
      end
      resources :pending_pos do
        collection do
          get :list_pending
          get :list_options
          get :list_all_po
          get :users
          get :companies
          post  :updateitem
          post  :cancel
        end

        member do
          post :recreate_sku
          post  :receive
          post :complete
          post :incomplete
          post :create_ship_plan
          put :update_bundle_quantity
          put :update_case_quantity
          get :check_sku
          post :add_items_to_internal_storage
          get :received_history
        end
      end

      delete '/inbound_shipment_items/:id' => 'inbound_shipments#removeitem'
      resources :inbound_shipments do
        collection do
          post :create_from_plan
          put :update_shipment_item
          put :update_shipment_item_by_ppo
          get :working_shipments
          post :add_item_into_shipment
          get :users
          get :locations
          post :create_from_ppo_plan
          post :add_item_into_shipment_by_ppo
          post :generate_location
          post :sync_shipments
          get :export_for_expiry_dates
        end
        member do
          get :reset_transport_plan
          get :sync_transport_plan
          get :void_transport_plan
          get :mark_as_shipped
          get :send_invoice
          post :add_invoice
          post :update_invoice_charges
          get :inbound_shipment_items
          get :print_mix_fba_labels
          post :print_mix_fba_labels_for_new_users
          post :add_location
          put :release_locations
          get :print_bulk_items_fba_labels
          post :add_items_into_shipment_by_ppoi
          put :un_assign_locations
        end
      end
      resources :inbound_shipplans, only: [:index]

      resources :transport_plans do
        collection do
          get :shipment_statuses
          get :users
        end
        member do
          delete :delete_from_amazon
        end
      end
      resources :addresses do
        collection do
          post :create_company_address
          post :create_vendor_address
          post :assign_company
        end
        member do
          get :vendor_addresses
          post :set_default
          get :company_addresses
        end
      end
      resources :vendors do
        member do
          get :checking_po_code
        end
        collection do
          get :vendor_categories
        end
      end
      resources :purchase_orders do
        collection do
          get :vendors_with_pos
          post :check_purchase_order
          post :refresh
          post :refresh_all
          delete :multi_delete
          post :skip_gated
          get :stats_by_order_id
          get :stats_by_order_id_ppoi_based
          get :stats_by_invoice_number
          put :attach_pos_with_order_id
          get :cost_by_order_id
          get :detail_by_vendorasin_of_order_id
          get :re_approve_invoices_count
          post :email_charge_link
          get :distribution_details
          get :credit_amount_summary
        end
        member do
          post :add_items_to_work_order
          get :by_vendor
          post :edit_item
        end
      end
      resources :pos, only: [:create] do
        collection do
          get :presiged_url
          get :vendors
        end
      end

      resources :repricer, except: [:index, :show, :new, :create, :edit, :update, :destroy] do
        collection do
          get :strategies
          get :get_strategies
          get :get_strategy
          post :create_strategy
          delete :delete_strategy

          get :list_products
          get :get_product
          get :list_price_history
          get :get_repricer_status
          get :is_data_synced
          get :get_daily_histories
          post :bulk_update_products
          post :subscribe_repricer
          post :set_repricer_mode
          post :assign_strategy
        end

        member do
          patch :update_strategy
          patch :sync_updated_cost_price
          patch :min_max_pricing
          patch :update_product
          patch :update_product_with_sellersku
          delete :delete_strategy
          delete :unsubscribe_repricer
        end
      end

      resources :warehouses do
        collection do
          post :add_user_to_warehouse
          get :users
        end
      end
      resources :drop_ships,  only: [:index, :create, :update, :destroy] do
        collection do
          get :orders
          get :combine_stats
          patch :update_user_status_and_card
          get :find_by_query
          post :by_search
          put :all_two_step_shipping_status
        end
        member do
          put :walmart_account_status
        end
      end

      resources :mws_order_items,  only: [:update]
      resources :order_invoices, only: [:update]
      resources :qb_subscriptions, only: [:index, :create, :update, :destroy] do
        collection do
          get :plans
        end
      end

      resources :vendor_items do
        member do
          put :dimensions
        end
      end
      resources :s_boxes, only: [:index, :show, :create, :destroy] do
        collection do
          put  :update_box_item_quantity
          post :submit_feed
        end
        member do
          post :add_items_into_box
        end
      end

    end
    namespace :v3 do
      resources :amazon_files do
        member do
          put :update_file_status
        end
      end
      resources :walmart_files do
        member do
          put :update_output_url
          put :update_file_progress
        end
      end
    end
  end

  post 'po'=> 'po#upload'
  post 'po/uploadfile' => 'po#uploadfile'
  post 'po/send' => 'po#sendpo'
  post 'po/send_pending' => 'po#send_pending'
  get 'po/index' => 'po#index'
  get 'po/list' => 'po#list'
  get 'po/listpo' => 'po#listpo'
  get 'po/load' => 'po#load'
  post 'po/delete' => 'po#delete'
  post 'po/deletebyvendor' => 'po#deletebyvendor'
  post 'po/updateitem' => 'po#updateitem'


  get 'pending_po/load' => 'pending_pos#load'
  get 'pending_po/loadpoindex' => 'pending_pos#loadpoindex'

  resources :outbound_shipments do
    collection do
      get :list_pending
      get :list_pending_all
      get :getshipplanfromstage
      get :createshipplan
      get :bagger_list
      get :list_bagger
      get :getbagger
      get :printbagger
      get :get_previous_address

      post  :printsticker
      get :ajax_download
      post :check_shipplan
      post :send_bagger
      post :generate_shipment_hash
      get :get_box_information
      post :print_mix_2d_barcode
      get :get_2d_label
    end

    member do
      get :finalize_shipment
    end
  end

  resources :transport_plans do
    collection do
      post :initiate_estimate
      post :estimate
      post :initiate_confirmation
      post :confirm
      get :print_box_labels
      get :print_pallete_labels
      get :print_box_labels_for_ltl
      post :remove_package
      post :remove_pallete
      post :remove_tracking
      get :print_bill_of_lading
      get :print_2d_label
      post :submit_box_information
      get :print_mix_labels
    end
    member do
      get :get_estimates
      post :upload_to_amazon
      post :confirm_shipment
      post :add_packages
      get :box_information
      post :update_box_information
      post :update_shipping_fee
    end
  end

  get 'inbound_shipplans/loadshipplan' => 'inbound_shipplans#loadshipplan'

  get 'contact-me', to: 'messages#new', as: 'new_message'
  post 'contact-me', to: 'home#create', as: 'create_message'

  get 'owner_steven' => 'admin#index'


  get 'elements/notification'
  get 'elements/spinner'
  get 'elements/animation'
  get 'elements/grid'
  get 'forms/standard'
  get 'forms/extended'
  get 'forms/validation'
  get 'tables/datatable'
  get 'tables/jqgrid'
  get 'ecommerce/ecommerce_orders'
  resources :pages, path: '' do
    collection do
      get :contact_us
      get :terms
      post :send_contact_information
      get :card_information
    end
  end

  get '/api/datatable' => 'api#datatable'
  get '/api/jqgrid' => 'api#jqgrid'
  get '/api/jqgridtree' => 'api#jqgridtree'

  get '/api/i18n/:locale' => 'api#i18n'

  get '/api/postbanner' => 'api#postbanner'
  get '/users/sendnotification'
  get '/react/catalogs/processing' => 'react/catalogs#index'
  get '/react/catalogs/processed' => 'react/catalogs#index'
  get '/react/catalogs/errors' => 'react/catalogs#index'

  get '/react/invoices' => 'react/invoices#index'
  get '/react/invoices/settings' => 'react/invoices#settings'

  get '/react/fba_removal_shipments/search' => 'react/fba_removal_shipments#search'

  get '/react/fba_removal_shipments' => 'react/fba_removal_shipments#index'
  get '/react/fba_removal_shipments/:id' => 'react/fba_removal_shipments#details'

  get '/admin/users' => 'react/admin_users#index'
  get '/react/affiliate/dashboard' => 'react/affiliate#dashboard'
  get '/react/affiliate/account_settings' => 'react/affiliate#account_settings'
  get '/react/master-internal-storage' => 'react/internal_storages#index'
  get '/react/internal-storage' => 'react/internal_storages#current_user_storage'
  get '/react/master_removal_invoices' => 'react/master_removal_invoices#index'
  get '/react/removal_invoices' => 'react/user_removal_invoices#index'
  get '/react/master-storage-invoices' => 'react/storage_invoices#index'
  get '/react/storage-invoices' => 'react/storage_invoices#end_user'
  get '/react/staging-inventories' => 'react/staging_inventories#index'
  get '/react/inbound_flow/combine' => 'react/inbound_flow#combine'
  get '/react/two_step_invoices' => 'react/invoices#two_step_invoices'
  get '/react/two_step_master_invoices' => 'react/invoices#two_step_master_invoices'


  get '/react/transport_plans' => 'react/shipments#index'
  get '/react/incomming_pos' => 'react/incomming_pos#index'

  get '/react/belt_removal/:shipmentid/:fnskus' => 'react/belt_removal#index'
  get '/api/v2/repricer/product/user/:user_id/seller-sku/:seller_sku' => 'api/v2/repricer#product_details_graph'
  put '/api/v2/repricer/strategy/:strategy_id/user/:user_id' => 'api/v2/repricer#assign_default_strategy'
  get '/api/v2/repricer/product/user/:user_id/stats' => 'api/v2/repricer#all_product_stats'
  get '/react/belt_removal/scan' => 'react/belt_removal#scan'

  get '/react/pending_po_indices' => 'react/purchase_orders#pending_po_indices'
  get '/react/orders_progress_update' => 'react/purchase_orders#pending_po_indices'
  get '/react/pending_po_indices/:id' => 'react/purchase_orders#pending_pos'
  get '/react/po/list' => 'react/purchase_orders#new_purchase_order'
  get '/react/all_orders' => 'react/all_orders#index'
  get '/react/users' => 'react/users#index'
  get '/react/pos/:id' => 'react/purchase_orders#purchase_order_detail'
  get '/react/po/list/:id' => 'react/purchase_orders#new_purchase_order'

  get '/react/profit_calculation_manager/dashboard' => 'react/profit_calculation_managers#dashboard'
  get '/react/profit_calculation_manager/invoices' => 'react/profit_calculation_managers#invoices'
  get '/react/bulk_shipment/:id' => 'react/purchase_orders#bulk_shipment'
  get '/react/combined-orders' => 'react/purchase_orders#combined_orders'
  get '/react/purchase_orders/po_invoices' => 'react/purchase_orders#po_invoices'
  get '/react/journal' => 'react/purchase_orders#journal'
  get '/react/purchase_orders/invoices' => 'react/purchase_orders#invoices'

  get '/react/reprice/strategy/:id' => 'react/reprice#repricing_add_strategy'
  get '/react/reprice/dashboard' => 'react/reprice#repricing_dashboard'
  get '/react/reprice/strategies' => 'react/reprice#repricing_strategy_listing'
  get '/react/reprice/products' => 'react/reprice#repricing_products_listing'
  get '/react/reprice/price-history' => 'react/reprice#repricing_price_history'
  get '/react/reprice/settings' => 'react/reprice#repricing_settings'
  get '/react/reprice/user-guide' => 'react/reprice#user_guide'
  get '/react/reprice/walk-through' => 'react/reprice#walk_through'

  get '/react/lister/upload' => 'react/drop_ships#upload_drop_ship'
  get '/react/lister/inventory' => 'react/drop_ships#upload_drop_ship'
  get '/react/lister/profitable_matches' => 'react/drop_ships#upload_drop_ship'
  get '/react/lister/approve_matches' => 'react/drop_ships#upload_drop_ship'
  get '/react/lister/listing_sku' => 'react/drop_ships#upload_drop_ship'
  get '/react/lister/restricted_brands' => 'react/drop_ships#upload_drop_ship'
  get '/react/auto_ordering' => 'react/drop_ships#upload_drop_ship'

  get '/react/orders_fulfillment' => 'react/orders_fulfillment#index'

  get '/react/referal_users' => 'react/referal_users#index'

  get '/react/drop-ships/upload' => 'react/drop_ships#upload_drop_ship'

  get '/react/charge_client/:id' => 'react/charge_client#index'

  namespace :react do
    resources :seller_skus do
      collection do
        get :info
      end
    end

    resources :products
    resources :companies
    resources :sales
    resources :fba_removal_shipments
    resources :catalogs
    resources :catalog_jobs
    resources :invoices
    resources :customer_invoices
    resources :user_invoices
    resources :user_removals
    resources :received_removal_orders
    resources :payments do
      collection do
        get :card_information
      end
    end
    resources :affiliate
    resources :test
    resources :subscription_invoices
    resources :inbound_flow
    resources :vendors
    resources :workers
  end

  resources :stripe do
    collection do
      post :webhooks
      get :manage_subscription
      get :get_subscription
      get :resubscribe
      get :cancel_subscription
      get :invoices
      get :invoice_by_id
      get :retry_invoice
      get :check_valid_coupon
      post :check_valid_coupon_for_user
    end
  end
end
