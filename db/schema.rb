# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# Note that this schema.rb definition is the authoritative source for your
# database schema. If you need to create the application database on another
# system, you should be using db:schema:load, not running all the migrations
# from scratch. The latter is a flawed and unsustainable approach (the more migrations
# you'll amass, the slower it'll run and the greater likelihood for issues).
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema.define(version: 20210908103901) do

  create_table "addresses", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "addressable_type"
    t.integer  "addressable_id"
    t.string   "title"
    t.string   "address_line_1"
    t.string   "address_line_2"
    t.string   "city"
    t.string   "zipcode"
    t.string   "state_or_province"
    t.string   "country"
    t.boolean  "default_address",   default: false
    t.datetime "created_at",                        null: false
    t.datetime "updated_at",                        null: false
    t.boolean  "owner_address",     default: false
    t.index ["address_line_1"], name: "index_addresses_on_address_line_1", using: :btree
    t.index ["address_line_2"], name: "index_addresses_on_address_line_2", using: :btree
    t.index ["addressable_id"], name: "index_addresses_on_addressable_id", using: :btree
    t.index ["addressable_type"], name: "index_addresses_on_addressable_type", using: :btree
    t.index ["city"], name: "index_addresses_on_city", using: :btree
    t.index ["default_address"], name: "index_addresses_on_default_address", using: :btree
    t.index ["title"], name: "index_addresses_on_title", using: :btree
    t.index ["zipcode"], name: "index_addresses_on_zipcode", using: :btree
  end

  create_table "affiliate_daily_performances", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "user_id"
    t.date     "performance_date"
    t.integer  "units_sold",                   default: 0
    t.float    "sale_amount",       limit: 24, default: 0.0
    t.float    "sale_cost_price",   limit: 24, default: 0.0
    t.float    "sale_price_profit", limit: 24, default: 0.0
    t.float    "margin",            limit: 24, default: 0.0
    t.float    "sellable_cost",     limit: 24, default: 0.0
    t.float    "inbound_cost",      limit: 24, default: 0.0
    t.float    "avg_30_days",       limit: 24, default: 0.0
    t.float    "sell_through_rate", limit: 24, default: 0.0
    t.integer  "missing_cost_skus",            default: 0
    t.integer  "stranded_skus",                default: 0
    t.datetime "created_at",                                 null: false
    t.datetime "updated_at",                                 null: false
    t.index ["user_id"], name: "index_affiliate_daily_performances_on_user_id", using: :btree
  end

  create_table "affiliate_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "user_id"
    t.float    "sales",                                 limit: 24
    t.float    "profit_with_cost",                      limit: 24
    t.float    "profit_without_cost",                   limit: 24
    t.float    "cost",                                  limit: 24
    t.float    "tirty_percent_profit_with_cost",        limit: 24
    t.string   "month"
    t.string   "year"
    t.datetime "created_at",                                       null: false
    t.datetime "updated_at",                                       null: false
    t.string   "pdf_url"
    t.string   "csv_url"
    t.string   "name"
    t.float    "sales_by_fbm",                          limit: 24
    t.float    "sales_by_fba",                          limit: 24
    t.float    "cost_by_fbm",                           limit: 24
    t.float    "cost_by_fba",                           limit: 24
    t.float    "profit_with_cost_by_fbm",               limit: 24
    t.float    "profit_with_cost_by_fba",               limit: 24
    t.float    "tirty_percent_profit_with_cost_by_fbm", limit: 24
    t.float    "tirty_percent_profit_with_cost_by_fma", limit: 24
    t.float    "refund_sales",                          limit: 24
    t.float    "refund_cost",                           limit: 24
    t.index ["user_id"], name: "index_affiliate_invoices_on_user_id", using: :btree
  end

  create_table "asin_sellers", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string  "seller_id"
    t.string  "sub_condition"
    t.integer "seller_positive_feedback_rating"
    t.integer "feedback_count"
    t.decimal "listing_price",                   precision: 7, scale: 2
    t.decimal "shipping",                        precision: 7, scale: 2
    t.boolean "is_buy_box_winner"
    t.boolean "is_fulfilled_by_amazon"
    t.boolean "is_featured_merchant"
    t.boolean "ships_domestically"
    t.string  "asin_str",                                                null: false
    t.index ["asin_str"], name: "index_asin_sellers_on_asin_str", using: :btree
    t.index ["seller_id"], name: "index_asin_sellers_on_seller_id", using: :btree
  end

  create_table "asin_with_costs", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "order_id"
    t.bigint   "vendorasin_id"
    t.float    "cost",          limit: 24
    t.datetime "created_at",               null: false
    t.datetime "updated_at",               null: false
    t.index ["vendorasin_id"], name: "index_asin_with_costs_on_vendorasin_id", using: :btree
  end

  create_table "box_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci" do |t|
    t.integer  "s_box_id"
    t.integer  "inbound_shipment_item_id"
    t.integer  "quantity"
    t.integer  "inbound_shipment_id"
    t.datetime "created_at",               null: false
    t.datetime "updated_at",               null: false
    t.index ["inbound_shipment_item_id"], name: "index_box_items_on_inbound_shipment_item_id", using: :btree
    t.index ["s_box_id"], name: "index_box_items_on_s_box_id", using: :btree
  end

  create_table "boxes", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "dimenstion_unit"
    t.float    "length",               limit: 24
    t.float    "width",                limit: 24
    t.float    "height",               limit: 24
    t.string   "weight_unit"
    t.float    "weight",               limit: 24
    t.integer  "transport_content_id"
    t.datetime "created_at",                      null: false
    t.datetime "updated_at",                      null: false
  end

  create_table "brands", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string "name"
    t.index ["name"], name: "index_brands_on_name", unique: true, using: :btree
  end

  create_table "categories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "asin"
    t.string   "browse_node_name"
    t.string   "browse_path_by_name"
    t.boolean  "has_children"
    t.string   "browse_node_id"
    t.string   "browse_path_by_id"
    t.string   "marketplace_id"
    t.datetime "created_at",          null: false
    t.datetime "updated_at",          null: false
  end

  create_table "companies", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
    t.string "addressline1"
    t.string "addressline2"
    t.string "city"
    t.string "zipcode"
    t.string "state"
    t.string "aws_api_key"
    t.string "aws_api_secretkey"
    t.string "aws_assoicate_tag"
    t.string "mws_api_key"
    t.string "logo"
    t.index ["name"], name: "index_companies_on_name", unique: true, using: :btree
  end

  create_table "contact_informations", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "name"
    t.string   "email"
    t.text     "message",    limit: 65535
    t.datetime "created_at",               null: false
    t.datetime "updated_at",               null: false
  end

  create_table "customer_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "user_id"
    t.integer  "vendor_id"
    t.string   "invoice_name",                                                    default: "",    null: false
    t.string   "invoice_link"
    t.string   "po_link"
    t.string   "labels"
    t.date     "vendor_order_placd"
    t.string   "order_no"
    t.string   "payment"
    t.string   "shipment"
    t.date     "order_date"
    t.integer  "received"
    t.integer  "shipped"
    t.decimal  "invoice_sales_order_cost",               precision: 11, scale: 2, default: "0.0"
    t.decimal  "warehouse_cost",                         precision: 11, scale: 2, default: "0.0"
    t.string   "warehouse_inv"
    t.decimal  "total_paid",                             precision: 11, scale: 2, default: "0.0"
    t.decimal  "profit_difference",                      precision: 11, scale: 2, default: "0.0"
    t.decimal  "refund",                                 precision: 11, scale: 2, default: "0.0"
    t.text     "note",                     limit: 65535
    t.datetime "created_at",                                                                      null: false
    t.datetime "updated_at",                                                                      null: false
    t.integer  "pending_po_index_id"
    t.index ["pending_po_index_id"], name: "index_customer_invoices_on_pending_po_index_id", using: :btree
    t.index ["user_id"], name: "index_customer_invoices_on_user_id", using: :btree
    t.index ["vendor_id"], name: "index_customer_invoices_on_vendor_id", using: :btree
  end

  create_table "distro_histories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.datetime "action_time"
    t.string   "action_type"
    t.integer  "pending_po_index_id"
    t.float    "credit",              limit: 24,    default: 0.0
    t.float    "credit_used",         limit: 24,    default: 0.0
    t.float    "amount",              limit: 24,    default: 0.0
    t.datetime "created_at",                                      null: false
    t.datetime "updated_at",                                      null: false
    t.string   "source"
    t.text     "note",                limit: 65535
    t.float    "charge_by_qb",        limit: 24
    t.float    "credit_before",       limit: 24
    t.text     "reason",              limit: 65535
    t.index ["pending_po_index_id"], name: "index_distro_histories_on_pending_po_index_id", using: :btree
  end

  create_table "drop_ship_mappings", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "site_name"
    t.text     "site_identifier",      limit: 65535
    t.string   "amazon_identifier"
    t.datetime "last_updated_at"
    t.float    "old_price",            limit: 24
    t.integer  "old_quantity"
    t.float    "current_price",        limit: 24
    t.integer  "current_quantity"
    t.integer  "user_id"
    t.datetime "created_at",                         null: false
    t.datetime "updated_at",                         null: false
    t.datetime "website_fetched_at"
    t.datetime "updated_on_amazon_at"
    t.string   "process_status"
    t.text     "error_message",        limit: 65535
    t.integer  "bundle_quantity"
    t.index ["user_id", "site_name", "site_identifier", "amazon_identifier"], name: "user_drop_ship_map", unique: true, length: { site_identifier: 200 }, using: :btree
    t.index ["user_id"], name: "index_drop_ship_mappings_on_user_id", using: :btree
  end

  create_table "entries", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "id_type",          limit: 5,  default: "ASIN"
    t.string   "id_value",         limit: 20
    t.string   "title"
    t.string   "description"
    t.bigint   "vendorasin_id"
    t.string   "status",           limit: 20, default: "processing"
    t.datetime "created_at",                                         null: false
    t.datetime "updated_at",                                         null: false
    t.string   "error_message",               default: "N/A"
    t.integer  "service_status",   limit: 1,  default: 0
    t.string   "asin",             limit: 10
    t.integer  "file_upload_id"
    t.float    "cost",             limit: 24
    t.integer  "pack_count"
    t.integer  "case_quantity"
    t.string   "vendor_sku",       limit: 60
    t.string   "item_description"
    t.index ["file_upload_id", "id_type", "id_value"], name: "index_entries_on_file_upload_id_and_id_type_and_id_value", unique: true, using: :btree
    t.index ["file_upload_id"], name: "index_entries_on_file_upload_id", using: :btree
    t.index ["id_type"], name: "index_entries_on_id_type", using: :btree
    t.index ["id_value"], name: "index_entries_on_id_value", using: :btree
    t.index ["service_status"], name: "index_entries_on_service_status", using: :btree
    t.index ["vendorasin_id"], name: "index_entries_on_vendorasin_id", using: :btree
  end

  create_table "fba_fulfillment_removal_order_details", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.datetime "request_date"
    t.string   "order_id"
    t.string   "order_type"
    t.string   "order_status"
    t.datetime "last_updated_date"
    t.string   "sku"
    t.string   "fnsku"
    t.string   "disposition"
    t.integer  "requested_quantity"
    t.integer  "cancelled_quantity"
    t.integer  "disposed_quantity"
    t.integer  "shipped_quantity"
    t.integer  "in_process_quantity"
    t.float    "removal_fee",         limit: 24
    t.string   "currency"
    t.integer  "user_id"
    t.bigint   "seller_sku_id"
    t.string   "inventory_action"
    t.boolean  "fulfilled",                         default: false
    t.string   "relist_status"
    t.text     "relist_message",      limit: 65535
    t.string   "relist_asin"
    t.string   "relist_sku"
    t.index ["seller_sku_id"], name: "index_fba_fulfillment_removal_order_details_on_seller_sku_id", using: :btree
    t.index ["user_id"], name: "index_fba_fulfillment_removal_order_details_on_user_id", using: :btree
  end

  create_table "fba_removal_shipments", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.datetime "request_date"
    t.string   "order_id",                   limit: 120
    t.datetime "shipment_date"
    t.string   "disposition",                limit: 20
    t.integer  "shipped_quantity",                         default: 0
    t.text     "carrier",                    limit: 65535
    t.text     "tracking_number",            limit: 65535
    t.bigint   "seller_sku_id"
    t.integer  "user_id"
    t.datetime "created_at",                                               null: false
    t.datetime "updated_at",                                               null: false
    t.integer  "received_quantity"
    t.string   "user_recorded_condition"
    t.string   "fnsku"
    t.integer  "sellable_quantity"
    t.integer  "unsellable_quantity"
    t.text     "user_note",                  limit: 65535
    t.string   "relist_status"
    t.string   "relist_asin"
    t.string   "relist_sku"
    t.string   "relist_message"
    t.boolean  "fulfilled",                                default: false
    t.string   "inventory_action"
    t.boolean  "inventory_action_completed",               default: false
    t.boolean  "assign_to_same_shipments",                 default: false
    t.string   "removal_order_type"
    t.index ["seller_sku_id"], name: "index_fba_removal_shipments_on_seller_sku_id", using: :btree
    t.index ["user_id"], name: "index_fba_removal_shipments_on_user_id", using: :btree
  end

  create_table "feeds", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name",                                 null: false
    t.string   "amazon_id",     default: "",           null: false
    t.string   "mail_to",       default: "",           null: false
    t.string   "status",        default: "processing"
    t.datetime "created_at",                           null: false
    t.datetime "updated_at",                           null: false
    t.integer  "vendor_id"
    t.string   "error_message", default: ""
    t.index ["vendor_id"], name: "index_feeds_on_vendor_id", using: :btree
  end

  create_table "file_upload_entries", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "file_upload_id"
    t.integer  "entry_id"
    t.float    "cost",             limit: 24
    t.integer  "pack_count"
    t.datetime "created_at",                     null: false
    t.datetime "updated_at",                     null: false
    t.string   "vendor_sku"
    t.integer  "vendoritem_id"
    t.text     "item_description", limit: 65535
    t.index ["entry_id"], name: "index_file_upload_entries_on_entry_id", using: :btree
    t.index ["file_upload_id"], name: "index_file_upload_entries_on_file_upload_id", using: :btree
    t.index ["vendor_sku"], name: "index_file_upload_entries_on_vendor_sku", using: :btree
    t.index ["vendoritem_id"], name: "index_file_upload_entries_on_vendoritem_id", using: :btree
  end

  create_table "file_uploads", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "file_name"
    t.string   "file_url"
    t.string   "output_file_url"
    t.string   "output_file_name"
    t.integer  "user_id"
    t.integer  "vendor_id"
    t.datetime "created_at",                                                                       null: false
    t.datetime "updated_at",                                                                       null: false
    t.datetime "last_processed_at",                           default: -> { "CURRENT_TIMESTAMP" }
    t.string   "status"
    t.integer  "progress",                                    default: 0
    t.string   "error_message"
    t.datetime "matching_last_processed_at",                  default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "lowest_price_last_processed_at",              default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "competitive_last_processed_at",               default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "estimate_fee_last_processed_at",              default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "scraping_last_processed_at",                  default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "est_sale_last_processed_at",                  default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "last_file_finalize_processed_at",             default: -> { "CURRENT_TIMESTAMP" }
    t.datetime "outer_category_last_processed_at",            default: -> { "CURRENT_TIMESTAMP" }
    t.float    "inbound_fee",                      limit: 24
    t.boolean  "real_prep_fee",                               default: false
    t.datetime "prep_details_last_processed_at",              default: -> { "CURRENT_TIMESTAMP" }
    t.string   "ecs_task_id"
    t.index ["status"], name: "index_file_uploads_on_status", using: :btree
    t.index ["user_id"], name: "index_file_uploads_on_user_id", using: :btree
    t.index ["vendor_id"], name: "index_file_uploads_on_vendor_id", using: :btree
  end

  create_table "financial_events", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "amazon_order_id"
    t.string   "amount_type"
    t.datetime "posted_date"
    t.bigint   "seller_sku_id"
    t.string   "transaction_type"
    t.integer  "quantity"
    t.float    "amount",             limit: 24
    t.string   "currency_code"
    t.datetime "created_at",                                        null: false
    t.datetime "updated_at",                                        null: false
    t.string   "reconcile_status",              default: "pending"
    t.integer  "user_id"
    t.boolean  "is_quantity_synced",            default: false
    t.integer  "synced_quantity",               default: 0
    t.index ["amazon_order_id", "amount_type", "posted_date", "seller_sku_id", "transaction_type", "user_id"], name: "unique_record", unique: true, using: :btree
    t.index ["amazon_order_id"], name: "index_financial_events_on_amazon_order_id", using: :btree
    t.index ["amount_type"], name: "index_financial_events_on_amount_type", using: :btree
    t.index ["posted_date"], name: "index_financial_events_on_posted_date", using: :btree
    t.index ["seller_sku_id"], name: "index_financial_events_on_seller_sku_id", using: :btree
    t.index ["transaction_type"], name: "index_financial_events_on_transaction_type", using: :btree
    t.index ["user_id"], name: "index_financial_events_on_user_id", using: :btree
  end

  create_table "financials_data", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "asin"
    t.string   "sku"
    t.float    "total_amazon_fee",            limit: 24, default: 0.0
    t.float    "total_fee",                   limit: 24, default: 0.0
    t.float    "total_gross_profit",          limit: 24, default: 0.0
    t.float    "total_net_profit",            limit: 24, default: 0.0
    t.float    "total_orders",                limit: 24, default: 0.0
    t.float    "total_other_finances",        limit: 24, default: 0.0
    t.datetime "purchase_date"
    t.datetime "created_at",                                           null: false
    t.datetime "updated_at",                                           null: false
    t.float    "total_sale_price_profit",     limit: 24, default: 0.0
    t.float    "total_buy_box_profit",        limit: 24, default: 0.0
    t.float    "total_income",                limit: 24, default: 0.0
    t.float    "total_taxes",                 limit: 24, default: 0.0
    t.float    "total_promotions",            limit: 24, default: 0.0
    t.integer  "user_id"
    t.bigint   "seller_sku_id"
    t.integer  "total_quantity"
    t.integer  "refund_units"
    t.float    "refund_sale",                 limit: 24
    t.float    "refund_total_amazon_fee",     limit: 24
    t.integer  "refund_total_orders"
    t.float    "refund_total_taxes",          limit: 24
    t.float    "refund_total_promotions",     limit: 24
    t.float    "refund_total_other_finances", limit: 24
    t.index ["asin", "sku", "purchase_date", "user_id"], name: "aspu_columns_uniq_index", unique: true, using: :btree
    t.index ["asin"], name: "index_financials_data_on_asin", using: :btree
    t.index ["seller_sku_id"], name: "index_financials_data_on_seller_sku_id", using: :btree
    t.index ["sku"], name: "index_financials_data_on_sku", using: :btree
    t.index ["total_amazon_fee"], name: "index_financials_data_on_total_amazon_fee", using: :btree
    t.index ["total_buy_box_profit"], name: "index_financials_data_on_total_buy_box_profit", using: :btree
    t.index ["total_fee"], name: "index_financials_data_on_total_fee", using: :btree
    t.index ["total_gross_profit"], name: "index_financials_data_on_total_gross_profit", using: :btree
    t.index ["total_income"], name: "index_financials_data_on_total_income", using: :btree
    t.index ["total_net_profit"], name: "index_financials_data_on_total_net_profit", using: :btree
    t.index ["total_orders"], name: "index_financials_data_on_total_orders", using: :btree
    t.index ["total_other_finances"], name: "index_financials_data_on_total_other_finances", using: :btree
    t.index ["total_sale_price_profit"], name: "index_financials_data_on_total_sale_price_profit", using: :btree
    t.index ["user_id"], name: "index_financials_data_on_user_id", using: :btree
  end

  create_table "fulfilled_removal_orders", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "order_id"
    t.string   "sku"
    t.integer  "user_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_fulfilled_removal_orders_on_user_id", using: :btree
  end

  create_table "images", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name"
    t.text     "url",                  limit: 65535
    t.integer  "outbound_shipment_id"
    t.datetime "created_at",                         null: false
    t.datetime "updated_at",                         null: false
    t.index ["outbound_shipment_id"], name: "index_images_on_outbound_shipment_id", using: :btree
  end

  create_table "inbound_shipment_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "inbound_shipment_id"
    t.string   "seller_sku"
    t.integer  "quantity_shipped",                   default: 0,     null: false
    t.integer  "quantity_in_case",                   default: 1,     null: false
    t.integer  "quantity_received",                  default: 0,     null: false
    t.date     "expired_date"
    t.datetime "created_at",                                         null: false
    t.datetime "updated_at",                                         null: false
    t.integer  "pending_po_id"
    t.boolean  "include_cost",                       default: true
    t.integer  "pack_count",                         default: 0
    t.integer  "outbound_shipment_id"
    t.boolean  "synced_status",                      default: false
    t.integer  "done_synced_quantity",               default: 0
    t.integer  "sold_quantity_added_to_work_orders"
    t.integer  "quantity_in_box",                    default: 0
    t.index ["inbound_shipment_id"], name: "index_inbound_shipment_items_on_inbound_shipment_id", using: :btree
    t.index ["outbound_shipment_id"], name: "index_inbound_shipment_items_on_outbound_shipment_id", using: :btree
    t.index ["pending_po_id"], name: "index_inbound_shipment_items_on_pending_po_id", using: :btree
    t.index ["seller_sku"], name: "index_inbound_shipment_items_on_seller_sku", using: :btree
  end

  create_table "inbound_shipments", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "postal_code"
    t.string   "name"
    t.string   "country_code"
    t.string   "state_or_province_code"
    t.string   "address_line2"
    t.string   "address_line1"
    t.string   "city"
    t.boolean  "are_cases_required",                                                       default: false
    t.string   "shipment_id",                                                                                  null: false
    t.string   "shipment_name"
    t.string   "destination_fulfillment_center_id"
    t.string   "label_prep_type"
    t.date     "checked_date"
    t.decimal  "partnered_estimate",                              precision: 64, scale: 2, default: "0.0"
    t.integer  "user_id"
    t.datetime "created_at",                                                                                   null: false
    t.datetime "updated_at",                                                                                   null: false
    t.string   "shipment_status",                                                          default: "WORKING"
    t.string   "invoice_name",                                                             default: ""
    t.boolean  "invoice_status",                                                           default: false
    t.float    "mix_label_charges",                 limit: 24,                             default: 0.0
    t.boolean  "invoice_sent",                                                             default: false
    t.integer  "mix_label_count",                                                          default: 0
    t.integer  "new_box_count",                                                            default: 0
    t.integer  "sold_as_set_count",                                                        default: 0
    t.string   "ship_to_city"
    t.string   "ship_to_postal_code"
    t.string   "ship_to_name"
    t.string   "ship_to_address1"
    t.string   "ship_to_address2"
    t.string   "ship_to_state"
    t.string   "attachment"
    t.text     "tranport_content_tmp",              limit: 65535
    t.integer  "sid_label_count",                                                          default: 0
    t.integer  "pending_po_index_id"
    t.integer  "generated_by_id"
    t.datetime "shipped_at"
    t.boolean  "delete_plan_by_ss",                                                        default: false
    t.text     "feed_message",                      limit: 65535
    t.string   "feed_status"
    t.index ["shipment_id"], name: "index_inbound_shipments_on_shipment_id", unique: true, using: :btree
    t.index ["shipped_at"], name: "index_inbound_shipments_on_shipped_at", using: :btree
    t.index ["user_id"], name: "index_inbound_shipments_on_user_id", using: :btree
  end

  create_table "inbound_shipplan_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "outbound_shipment_id"
    t.integer  "inbound_shipplan_id"
    t.integer  "box_qty",              default: 0, null: false
    t.integer  "case_qty",             default: 0, null: false
    t.integer  "ship_qty",             default: 0, null: false
    t.datetime "created_at",                       null: false
    t.datetime "updated_at",                       null: false
    t.integer  "pending_po_id"
    t.index ["inbound_shipplan_id"], name: "index_inbound_shipplan_items_on_inbound_shipplan_id", using: :btree
    t.index ["outbound_shipment_id"], name: "index_inbound_shipplan_items_on_outbound_shipment_id", using: :btree
  end

  create_table "inbound_shipplans", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "postal_code"
    t.string   "name"
    t.string   "country_code"
    t.string   "state_or_province_code"
    t.string   "address_line2"
    t.string   "address_line1"
    t.string   "city"
    t.boolean  "are_cases_required",                                         default: false
    t.string   "shipplan_id",                                                                 null: false
    t.string   "shipment_name"
    t.string   "destination_fulfillment_center_id"
    t.string   "label_prep_type"
    t.date     "checked_date"
    t.decimal  "partnered_estimate",                precision: 64, scale: 2, default: "0.0"
    t.string   "shipplan_status",                                            default: "PLAN"
    t.integer  "user_id"
    t.datetime "created_at",                                                                  null: false
    t.datetime "updated_at",                                                                  null: false
    t.string   "ship_to_city"
    t.string   "ship_to_postal_code"
    t.string   "ship_to_name"
    t.string   "ship_to_address1"
    t.string   "ship_to_address2"
    t.string   "ship_to_state"
    t.index ["shipplan_id"], name: "index_inbound_shipplans_on_shipplan_id", unique: true, using: :btree
    t.index ["user_id"], name: "index_inbound_shipplans_on_user_id", using: :btree
  end

  create_table "inventory_histories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.float    "price",                      limit: 24
    t.integer  "total_quantity"
    t.integer  "fulfillable_quantity"
    t.integer  "unsellable_quantity"
    t.integer  "reserved_quantity"
    t.integer  "per_unit_volume"
    t.integer  "inbound_working_quantity"
    t.integer  "inbound_shipped_quantity"
    t.integer  "inbound_receiving_quantity"
    t.bigint   "seller_sku_id"
    t.datetime "created_at",                            null: false
    t.datetime "updated_at",                            null: false
    t.index ["seller_sku_id"], name: "index_inventory_histories_on_seller_sku_id", using: :btree
  end

  create_table "inventory_supply_lists", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "condition"
    t.integer  "total_supply_quantity"
    t.string   "earliest_availability_timepoint_type"
    t.datetime "earliest_availability_date_time"
    t.float    "earliest_availability_currency_amount", limit: 24
    t.string   "fnsku"
    t.integer  "in_stock_supply_quantity"
    t.string   "asin"
    t.string   "seller_sku"
    t.integer  "user_id"
    t.datetime "created_at",                                       null: false
    t.datetime "updated_at",                                       null: false
    t.index ["user_id"], name: "index_inventory_supply_lists_on_user_id", using: :btree
  end

  create_table "invoice_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "invoice_id"
    t.integer  "pending_po_id"
    t.integer  "quantity",                               default: 0,     null: false
    t.decimal  "cost",          precision: 11, scale: 2, default: "0.0"
    t.datetime "created_at",                                             null: false
    t.datetime "updated_at",                                             null: false
    t.index ["invoice_id"], name: "index_invoice_items_on_invoice_id", using: :btree
    t.index ["pending_po_id"], name: "index_invoice_items_on_pending_po_id", using: :btree
  end

  create_table "invoice_references", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "invoiceable_id"
    t.string   "invoiceable_type"
    t.float    "amount_due",       limit: 24, default: 0.0
    t.float    "amount_paid",      limit: 24, default: 0.0
    t.float    "tax",              limit: 24, default: 0.0
    t.string   "invoice_name"
    t.datetime "paid_at"
    t.datetime "created_at",                                null: false
    t.datetime "updated_at",                                null: false
    t.integer  "user_id"
    t.datetime "approved_at"
    t.index ["invoice_name"], name: "index_invoice_references_on_invoice_name", using: :btree
    t.index ["invoiceable_id"], name: "index_invoice_references_on_invoiceable_id", using: :btree
    t.index ["invoiceable_type"], name: "index_invoice_references_on_invoiceable_type", using: :btree
    t.index ["user_id"], name: "index_invoice_references_on_user_id", using: :btree
  end

  create_table "invoiceables", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "invoice_id"
    t.integer  "invoice_type"
    t.float    "amount_due",   limit: 24
    t.float    "amount_paid",  limit: 24
    t.float    "tax",          limit: 24
    t.float    "invoice_name", limit: 24
    t.datetime "paid_at"
    t.datetime "created_at",              null: false
    t.datetime "updated_at",              null: false
  end

  create_table "invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "user_id"
    t.string   "invoice_name"
    t.datetime "created_at",                                                 null: false
    t.datetime "updated_at",                                                 null: false
    t.integer  "ship_term",                                  default: 0
    t.decimal  "shipping_cost",     precision: 11, scale: 2, default: "0.0"
    t.decimal  "adjustment_cost",   precision: 11, scale: 2, default: "0.0"
    t.string   "adjustment_reason",                          default: ""
    t.date     "check_date"
    t.boolean  "cleared",                                    default: false
    t.boolean  "printed",                                    default: false
    t.string   "check_number",                               default: ""
    t.boolean  "reported",                                   default: false
    t.index ["user_id"], name: "index_invoices_on_user_id", using: :btree
  end

  create_table "location_histories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "user_id"
    t.integer  "location_id"
    t.datetime "start_time"
    t.datetime "end_time"
    t.datetime "created_at",   null: false
    t.datetime "updated_at",   null: false
    t.integer  "warehouse_id"
    t.index ["location_id"], name: "index_location_histories_on_location_id", using: :btree
    t.index ["user_id"], name: "index_location_histories_on_user_id", using: :btree
    t.index ["warehouse_id"], name: "index_location_histories_on_warehouse_id", using: :btree
  end

  create_table "location_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "user_id"
    t.integer  "location_id"
    t.integer  "storeditem_id"
    t.integer  "quantity"
    t.datetime "created_at",                       null: false
    t.datetime "updated_at",                       null: false
    t.string   "relist_status"
    t.string   "relist_asin"
    t.string   "relist_sku"
    t.string   "relist_message"
    t.integer  "sellable_quantity",    default: 0
    t.integer  "unsellable_quantity",  default: 0
    t.integer  "staging_quantity",     default: 0
    t.string   "item_status"
    t.integer  "outbound_shipment_id"
    t.integer  "warehouse_id"
    t.integer  "pending_po_id"
    t.index ["location_id"], name: "index_location_items_on_location_id", using: :btree
    t.index ["pending_po_id"], name: "index_location_items_on_pending_po_id", using: :btree
    t.index ["storeditem_id"], name: "index_location_items_on_storeditem_id", using: :btree
    t.index ["user_id"], name: "index_location_items_on_user_id", using: :btree
  end

  create_table "location_logs", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "user_id"
    t.integer  "location_id"
    t.string   "asin"
    t.string   "fnsku"
    t.string   "title"
    t.string   "action",      default: "added"
    t.datetime "created_at",                    null: false
    t.datetime "updated_at",                    null: false
    t.index ["location_id"], name: "index_location_logs_on_location_id", using: :btree
    t.index ["user_id"], name: "index_location_logs_on_user_id", using: :btree
  end

  create_table "locations", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "pallet"
    t.string   "row"
    t.integer  "user_id"
    t.datetime "created_at",                     null: false
    t.datetime "updated_at",                     null: false
    t.boolean  "removal_action", default: false
    t.integer  "warehouse_id"
    t.index ["user_id"], name: "index_locations_on_user_id", using: :btree
  end

  create_table "miscellaneous_charges", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.decimal  "amount",                    precision: 11, scale: 2, default: "0.0"
    t.datetime "charged_at"
    t.string   "channel",                                            default: "FBA"
    t.text     "description", limit: 65535
    t.integer  "user_id"
    t.datetime "created_at",                                                         null: false
    t.datetime "updated_at",                                                         null: false
    t.index ["user_id"], name: "index_miscellaneous_charges_on_user_id", using: :btree
  end

  create_table "mws_order_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.text     "product_name",            limit: 65535
    t.string   "sku"
    t.string   "asin"
    t.integer  "number_of_items"
    t.string   "item_status"
    t.integer  "quantity"
    t.string   "currency"
    t.decimal  "item_price",                            precision: 10, scale: 2
    t.decimal  "item_tax",                              precision: 10, scale: 2
    t.decimal  "shipping_price",                        precision: 10, scale: 2
    t.decimal  "shipping_tax",                          precision: 10, scale: 2
    t.decimal  "gift_wrap_price",                       precision: 10, scale: 2
    t.decimal  "gift_wrap_tax",                         precision: 10, scale: 2
    t.decimal  "item_promotion_discount",               precision: 10, scale: 2
    t.decimal  "ship_promotion_discount",               precision: 10, scale: 2
    t.string   "promotion_ids"
    t.boolean  "is_business_order"
    t.string   "purchase_order_number"
    t.decimal  "price_designation",                     precision: 10, scale: 2
    t.datetime "created_at",                                                     null: false
    t.datetime "updated_at",                                                     null: false
    t.integer  "mws_order_id"
    t.bigint   "seller_sku_id"
    t.float    "retailer_purchase_cost",  limit: 24
    t.string   "credit_card"
    t.string   "user_status"
    t.index ["asin"], name: "index_mws_order_items_on_asin", using: :btree
    t.index ["mws_order_id"], name: "index_mws_order_items_on_mws_order_id", using: :btree
    t.index ["seller_sku_id", "mws_order_id"], name: "index_mws_order_items_on_seller_sku_id_and_mws_order_id", unique: true, using: :btree
    t.index ["sku"], name: "index_mws_order_items_on_sku", using: :btree
  end

  create_table "mws_orders", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "amazon_order_id"
    t.string   "merchant_order_id"
    t.datetime "purchase_date"
    t.datetime "last_updated_date"
    t.string   "order_status"
    t.string   "fulfillment_channel"
    t.string   "sales_channel"
    t.string   "order_channel"
    t.string   "url"
    t.string   "ship_service_level"
    t.string   "address_type"
    t.string   "ship_city"
    t.string   "ship_postal_code"
    t.string   "ship_state"
    t.string   "ship_country"
    t.datetime "created_at",                              null: false
    t.datetime "updated_at",                              null: false
    t.integer  "user_id"
    t.string   "reconcile_status",    default: "pending"
    t.datetime "shipped_date"
    t.index ["user_id", "amazon_order_id"], name: "index_mws_orders_on_user_id_and_amazon_order_id", unique: true, using: :btree
    t.index ["user_id"], name: "index_mws_orders_on_user_id", using: :btree
  end

  create_table "mws_report_requests", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "report_request_id"
    t.string   "report_id"
    t.string   "report_type"
    t.date     "start_date"
    t.date     "end_date"
    t.string   "report_processing_status"
    t.string   "report_read_status"
    t.integer  "attempt"
    t.datetime "created_at",                               null: false
    t.datetime "updated_at",                               null: false
    t.integer  "user_id"
    t.integer  "user_market_place_id"
    t.boolean  "done_no_data",             default: false
    t.index ["user_id"], name: "index_mws_report_requests_on_user_id", using: :btree
    t.index ["user_market_place_id"], name: "index_mws_report_requests_on_user_market_place_id", using: :btree
  end

  create_table "order_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "order_id"
    t.text     "file_url",               limit: 65535
    t.datetime "created_at",                           null: false
    t.datetime "updated_at",                           null: false
    t.float    "vendor_invoiced_amount", limit: 24
  end

  create_table "out_stages", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "box_qty"
    t.integer  "case_per_box"
    t.date     "expired_date"
    t.date     "received_date"
    t.string   "status",        default: "RECEIVED"
    t.integer  "pending_po_id"
    t.datetime "created_at",                         null: false
    t.datetime "updated_at",                         null: false
    t.index ["pending_po_id"], name: "index_out_stages_on_pending_po_id", using: :btree
  end

  create_table "outbound_shipmemt_packages", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "outbound_shipment_id"
    t.integer  "package_id"
    t.datetime "created_at",           null: false
    t.datetime "updated_at",           null: false
    t.index ["outbound_shipment_id"], name: "index_outbound_shipmemt_packages_on_outbound_shipment_id", using: :btree
    t.index ["package_id"], name: "index_outbound_shipmemt_packages_on_package_id", using: :btree
  end

  create_table "outbound_shipment_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "outbound_shipment_id"
    t.integer  "inbound_shipment_item_id"
    t.integer  "in_shipment_quantity"
    t.datetime "created_at",               null: false
    t.datetime "updated_at",               null: false
    t.index ["inbound_shipment_item_id"], name: "index_outbound_shipment_items_on_inbound_shipment_item_id", using: :btree
    t.index ["outbound_shipment_id"], name: "index_outbound_shipment_items_on_outbound_shipment_id", using: :btree
  end

  create_table "outbound_shipments", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "box_qty",                             default: 1
    t.integer  "show_case_qty",                       default: 0
    t.integer  "case_qty",                            default: 1
    t.date     "expired_date"
    t.date     "received_date"
    t.boolean  "case",                                default: true
    t.datetime "created_at",                                               null: false
    t.datetime "updated_at",                                               null: false
    t.integer  "pending_po_id"
    t.boolean  "bagger",                              default: false,      null: false
    t.string   "stage_status",                        default: "RECEIVED"
    t.string   "shipment_id"
    t.integer  "boxed_quantity",                      default: 0
    t.string   "workable_type"
    t.integer  "workable_id"
    t.integer  "working_quantity",                    default: 0
    t.string   "working_status"
    t.integer  "vendoritem_id"
    t.boolean  "loose_box",                           default: false
    t.float    "cost",                     limit: 24
    t.integer  "inbound_shipment_item_id"
    t.integer  "in_shipment_quantity",                default: 0
    t.integer  "work_order_detail_id"
    t.boolean  "by_new_flow",                         default: false
    t.string   "on_create_box_status"
    t.integer  "label_index"
    t.integer  "ppo_bundle_quantity",                 default: 1
    t.integer  "removed_from_belt",                   default: 0
    t.string   "removal_label_status"
    t.integer  "printed_labels_count",                default: 0
    t.integer  "receiver_id"
    t.string   "po_name"
    t.string   "order_id"
    t.integer  "removed_quantity",                    default: 0
    t.integer  "location_item_id"
    t.integer  "sold_quantity",                       default: 0
    t.index ["inbound_shipment_item_id"], name: "index_outbound_shipments_on_inbound_shipment_item_id", using: :btree
    t.index ["pending_po_id"], name: "index_outbound_shipments_on_pending_po_id", using: :btree
    t.index ["vendoritem_id"], name: "index_outbound_shipments_on_vendoritem_id", using: :btree
    t.index ["workable_type", "workable_id"], name: "index_outbound_shipments_on_workable_type_and_workable_id", using: :btree
  end

  create_table "package_informations", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "asin"
    t.integer  "quantity"
    t.date     "expiry_date"
    t.integer  "package_id"
    t.datetime "created_at",  null: false
    t.datetime "updated_at",  null: false
    t.integer  "box_id"
  end

  create_table "packages", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "dimenstion_unit"
    t.float    "length",               limit: 24
    t.float    "width",                limit: 24
    t.float    "height",               limit: 24
    t.string   "weight_unit"
    t.float    "weight",               limit: 24
    t.integer  "transport_content_id"
    t.datetime "created_at",                      null: false
    t.datetime "updated_at",                      null: false
  end

  create_table "palletes", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "dimension_unit"
    t.float    "length",               limit: 24
    t.float    "width",                limit: 24
    t.float    "height",               limit: 24
    t.string   "weight_unit"
    t.float    "weight",               limit: 24
    t.boolean  "is_stacked",                      default: false
    t.integer  "transport_content_id"
    t.datetime "created_at",                                      null: false
    t.datetime "updated_at",                                      null: false
  end

  create_table "pending_po_index_arriveds", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "vendor_address_id"
    t.datetime "received_at"
    t.text     "tracking_number",     limit: 65535
    t.integer  "user_id"
    t.integer  "pending_po_index_id"
    t.datetime "created_at",                        null: false
    t.datetime "updated_at",                        null: false
    t.index ["pending_po_index_id"], name: "index_pending_po_index_arriveds_on_pending_po_index_id", using: :btree
    t.index ["user_id"], name: "index_pending_po_index_arriveds_on_user_id", using: :btree
  end

  create_table "pending_po_indices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "po_index"
    t.string   "po_name"
    t.integer  "vendor_id"
    t.datetime "created_at",                                               null: false
    t.datetime "updated_at",                                               null: false
    t.integer  "pending_status",                           default: 0
    t.integer  "company_address_id"
    t.integer  "vendor_address_id"
    t.string   "tracking_number"
    t.string   "invoice_file"
    t.string   "customer_code"
    t.string   "po_code"
    t.integer  "warehouse_id"
    t.string   "labels_status"
    t.text     "labels_error_message",       limit: 65535
    t.boolean  "for_bulk_shipment",                        default: false
    t.string   "order_id"
    t.boolean  "charged"
    t.datetime "charged_at"
    t.string   "distro_stripe_charge_id"
    t.boolean  "is_credit_added"
    t.datetime "sales_confirmation_sent_at"
    t.datetime "invoice_approved_at"
    t.boolean  "is_skip_surcharge",                        default: false
    t.float    "charged_amount",             limit: 24
    t.float    "credit_issued",              limit: 24
    t.datetime "credit_issued_at"
    t.float    "credit_used",                limit: 24
    t.float    "charged_by_card",            limit: 24
    t.float    "warehouse_received_amount",  limit: 24
    t.datetime "received_at"
    t.string   "distro_qb_charge_id"
    t.string   "invoice_number"
    t.datetime "deleted_at"
    t.boolean  "marked_as_hide",                           default: false
    t.text     "invoice_urls",               limit: 65535
    t.boolean  "received_after_approval",                  default: true
    t.boolean  "po_for_distro",                            default: false
    t.datetime "expected_delivery_at"
    t.boolean  "fulfilled_to_work_order"
    t.float    "adjustment_amount",          limit: 24
    t.text     "adjustment_reason",          limit: 65535
    t.datetime "adjustment_date"
    t.float    "credit_charge",              limit: 24,    default: 0.0
    t.text     "cpo_invoice_urls",           limit: 65535
    t.boolean  "case_packed"
    t.index ["deleted_at"], name: "index_pending_po_indices_on_deleted_at", using: :btree
    t.index ["order_id"], name: "index_pending_po_indices_on_order_id", using: :btree
    t.index ["tracking_number"], name: "index_pending_po_indices_on_tracking_number", using: :btree
    t.index ["vendor_id"], name: "index_pending_po_indices_on_vendor_id", using: :btree
  end

  create_table "pending_pos", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "order_quantity"
    t.integer  "received_quantity",                                                    default: 0
    t.integer  "pending_po_index_id"
    t.integer  "vendoritem_id"
    t.datetime "created_at",                                                                           null: false
    t.datetime "updated_at",                                                                           null: false
    t.decimal  "cost",                                       precision: 64, scale: 12, default: "0.0"
    t.integer  "damaged_qty",                                                          default: 0
    t.integer  "mispick_qty",                                                          default: 0
    t.integer  "customer_invoice_id"
    t.integer  "confirmed_qty",                                                        default: 0
    t.integer  "paid_qty",                                                             default: 0
    t.integer  "invoice_id"
    t.decimal  "warehouse_paid",                             precision: 11, scale: 2,  default: "0.0"
    t.integer  "warehouse_invoiced_qty",                                               default: 0
    t.decimal  "warehouse_invoiced_unit_cost",               precision: 11, scale: 2,  default: "0.0"
    t.datetime "status_date"
    t.integer  "status",                                                               default: 0
    t.integer  "location_item_id"
    t.boolean  "hold_for_pictures",                                                    default: false
    t.integer  "bundle_quantity"
    t.integer  "case_quantity"
    t.string   "order_id"
    t.string   "invoice_number"
    t.integer  "in_shipment_quantity",                                                 default: 0
    t.float    "ship_fee",                     limit: 24,                              default: 0.0
    t.boolean  "completed",                                                            default: false
    t.integer  "quantity_on_invoice"
    t.float    "reimbursed",                   limit: 24
    t.float    "buy_box_price",                limit: 24
    t.float    "distro_cost",                  limit: 24
    t.text     "corrective_action",            limit: 65535
    t.float    "vendor_credit",                limit: 24,                              default: 0.0
    t.float    "amazon_credit",                limit: 24,                              default: 0.0
    t.text     "notes",                        limit: 65535
    t.text     "amazon_corrective_actions",    limit: 65535
    t.datetime "deleted_at"
    t.float    "fbafee",                       limit: 24
    t.float    "prep_fee",                     limit: 24
    t.float    "commissiionfee",               limit: 24
    t.float    "storage_fee",                  limit: 24
    t.string   "vendorsku"
    t.index ["customer_invoice_id"], name: "index_pending_pos_on_customer_invoice_id", using: :btree
    t.index ["deleted_at"], name: "index_pending_pos_on_deleted_at", using: :btree
    t.index ["invoice_id"], name: "index_pending_pos_on_invoice_id", using: :btree
    t.index ["invoice_number"], name: "index_pending_pos_on_invoice_number", using: :btree
    t.index ["location_item_id"], name: "index_pending_pos_on_location_item_id", using: :btree
    t.index ["order_id"], name: "index_pending_pos_on_order_id", using: :btree
    t.index ["pending_po_index_id"], name: "index_pending_pos_on_pending_po_index_id", using: :btree
    t.index ["vendoritem_id"], name: "index_pending_pos_on_vendoritem_id", using: :btree
  end

  create_table "po_stats", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "order_quantity"
    t.float    "order_cost",                  limit: 24
    t.integer  "quantity_on_invoice"
    t.float    "cost_on_invoice",             limit: 24
    t.integer  "warehouse_received_quantity"
    t.float    "warehouse_received_cost",     limit: 24
    t.integer  "shipped_to_amz_quantity"
    t.integer  "amz_received_quantity"
    t.float    "amz_received_cost",           limit: 24
    t.integer  "reimbursed_quantity"
    t.float    "reimbursed_cost",             limit: 24
    t.integer  "user_id"
    t.datetime "created_at",                             null: false
    t.datetime "updated_at",                             null: false
    t.float    "shipped_to_amz_cost",         limit: 24
    t.integer  "warehouse_pending_quantity"
    t.float    "warehouse_pending_cost",      limit: 24
    t.index ["user_id"], name: "index_po_stats_on_user_id", using: :btree
  end

  create_table "po_statuses", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "po_status"
  end

  create_table "pos", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "order_quantity"
    t.integer  "vendoritem_id"
    t.datetime "created_at",                                     null: false
    t.datetime "updated_at",                                     null: false
    t.integer  "received_qty",                   default: 0
    t.integer  "po_status_id",                   default: 0
    t.integer  "location_item_id"
    t.integer  "bundle_quantity"
    t.integer  "case_quantity"
    t.string   "sku_status"
    t.boolean  "automatic_generated",            default: false
    t.float    "ship_fee",            limit: 24, default: 0.0
    t.float    "list_price",          limit: 24
    t.integer  "feed_id"
    t.index ["feed_id"], name: "index_pos_on_feed_id", using: :btree
    t.index ["location_item_id"], name: "index_pos_on_location_item_id", using: :btree
    t.index ["po_status_id"], name: "index_pos_on_po_status_id", using: :btree
    t.index ["vendoritem_id"], name: "index_pos_on_vendoritem_id", using: :btree
  end

  create_table "preparation_charges", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "charge_type"
    t.integer  "units",                          default: 0
    t.float    "unit_price",          limit: 24, default: 0.0
    t.integer  "shipment_invoice_id"
    t.datetime "created_at",                                   null: false
    t.datetime "updated_at",                                   null: false
  end

  create_table "product_groups", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
    t.index ["name"], name: "index_product_groups_on_name", unique: true, using: :btree
  end

  create_table "product_types", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
    t.index ["name"], name: "index_product_types_on_name", unique: true, using: :btree
  end

  create_table "proxies", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "ip"
    t.integer  "port"
    t.string   "proxies"
    t.string   "user"
    t.string   "password"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "pull_inventories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "inputfileurl"
    t.string   "inputfilename"
    t.integer  "idcolumn",          default: -1
    t.integer  "costcolumn",        default: -1
    t.integer  "skucolumn",         default: -1
    t.boolean  "getestimatesales",  default: true
    t.boolean  "getisamazonsale",   default: true
    t.integer  "user_id"
    t.integer  "vendor_id"
    t.integer  "skynet_id_type_id"
    t.integer  "skynet_status_id"
    t.datetime "created_at",                       null: false
    t.datetime "updated_at",                       null: false
    t.index ["inputfileurl"], name: "index_pull_inventories_on_inputfileurl", unique: true, using: :btree
    t.index ["skynet_id_type_id"], name: "index_pull_inventories_on_skynet_id_type_id", using: :btree
    t.index ["skynet_status_id"], name: "index_pull_inventories_on_skynet_status_id", using: :btree
    t.index ["user_id"], name: "index_pull_inventories_on_user_id", using: :btree
    t.index ["vendor_id"], name: "index_pull_inventories_on_vendor_id", using: :btree
  end

  create_table "qb_accounts", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name"
    t.string   "customer_id"
    t.string   "source_id"
    t.string   "source_type"
    t.integer  "user_id"
    t.datetime "created_at",  null: false
    t.datetime "updated_at",  null: false
    t.index ["user_id"], name: "index_qb_accounts_on_user_id", using: :btree
  end

  create_table "qb_plans", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name"
    t.float    "amount",     limit: 24
    t.integer  "interval"
    t.datetime "created_at",            null: false
    t.datetime "updated_at",            null: false
  end

  create_table "qb_subscriptions", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "qb_plan_id"
    t.datetime "last_charged_at"
    t.integer  "user_id"
    t.datetime "created_at",      null: false
    t.datetime "updated_at",      null: false
    t.string   "qb_charge_id"
    t.string   "status"
    t.datetime "start_date"
    t.datetime "end_date"
    t.string   "charge_status"
    t.index ["qb_plan_id"], name: "index_qb_subscriptions_on_qb_plan_id", using: :btree
    t.index ["user_id"], name: "index_qb_subscriptions_on_user_id", using: :btree
  end

  create_table "quickbooks", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.text     "access_token",               limit: 65535
    t.datetime "expires_at"
    t.text     "refresh_token",              limit: 65535
    t.datetime "x_refresh_token_expires_at"
    t.bigint   "realm_id"
    t.datetime "created_at",                                                   null: false
    t.datetime "updated_at",                                                   null: false
    t.string   "creds_for",                                default: "default"
  end

  create_table "raked_categories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
    t.index ["name"], name: "index_raked_categories_on_name", unique: true, using: :btree
  end

  create_table "removal_box_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "tracking_number"
    t.integer  "no_of_items"
    t.integer  "units"
    t.float    "box_amount",         limit: 24
    t.float    "units_amount",       limit: 24
    t.integer  "removal_invoice_id"
    t.datetime "created_at",                    null: false
    t.datetime "updated_at",                    null: false
    t.index ["removal_invoice_id"], name: "index_removal_box_invoices_on_removal_invoice_id", using: :btree
  end

  create_table "removal_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "name"
    t.integer  "user_id"
    t.string   "status"
    t.string   "month"
    t.datetime "created_at",                                      null: false
    t.datetime "updated_at",                                      null: false
    t.datetime "approval_date"
    t.datetime "paid_at"
    t.string   "year"
    t.string   "stripe_charge_id"
    t.datetime "payment_requested_at"
    t.boolean  "default_source_bank",             default: false
    t.string   "source_last_four"
    t.float    "chargeable_total",     limit: 24
    t.boolean  "declined",                        default: false
    t.string   "qb_charge_id"
    t.index ["user_id"], name: "index_removal_invoices_on_user_id", using: :btree
  end

  create_table "report_logs", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "report_type"
    t.datetime "last_ran_at"
    t.text     "report_params",   limit: 4294967295,              collation: "utf8mb4_bin"
    t.datetime "created_at",                         null: false
    t.datetime "updated_at",                         null: false
    t.string   "reportable_type"
    t.integer  "reportable_id"
    t.string   "status"
    t.string   "message"
    t.string   "history_type"
    t.integer  "user_id"
    t.time     "duration"
    t.integer  "fetched_records"
    t.integer  "total_records"
    t.datetime "start_time"
    t.datetime "end_time"
    t.index ["reportable_type", "reportable_id"], name: "index_report_logs_on_reportable_type_and_reportable_id", using: :btree
  end

  create_table "roles", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name", null: false
    t.index ["name"], name: "index_roles_on_name", unique: true, using: :btree
  end

  create_table "rs_images", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "name"
    t.text     "url",                     limit: 65535
    t.integer  "fba_removal_shipment_id"
    t.datetime "created_at",                            null: false
    t.datetime "updated_at",                            null: false
    t.index ["fba_removal_shipment_id"], name: "index_rs_images_on_fba_removal_shipment_id", using: :btree
  end

  create_table "s_boxes", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci" do |t|
    t.datetime "created_at",          null: false
    t.datetime "updated_at",          null: false
    t.integer  "inbound_shipment_id"
  end

  create_table "seller_skus", id: :bigint, force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "sku"
    t.decimal  "price",                                                  precision: 64, scale: 2, default: "0.0"
    t.string   "fnsku"
    t.string   "inbound_destination"
    t.string   "prepinstruction"
    t.string   "age"
    t.integer  "age_0_90",                                                                        default: 0
    t.integer  "age_91_180",                                                                      default: 0
    t.integer  "age_181_270",                                                                     default: 0
    t.integer  "age_271_360",                                                                     default: 0
    t.integer  "age_365_plus",                                                                    default: 0
    t.boolean  "snl",                                                                             default: false
    t.integer  "last1daysales",                                                                   default: 0
    t.integer  "last7daysales",                                                                   default: 0
    t.integer  "last30daysales",                                                                  default: 0
    t.integer  "last60daysales",                                                                  default: 0
    t.integer  "last90daysales",                                                                  default: 0
    t.integer  "last360daysales",                                                                 default: 0
    t.integer  "item_quantity",                                                                   default: 0
    t.integer  "inbound_quantity",                                                                default: 0
    t.integer  "reserved_quantity",                                                               default: 0
    t.integer  "reserved_fc_processing",                                                          default: 0
    t.integer  "reserved_fc_transfers",                                                           default: 0
    t.integer  "reserved_customerorders",                                                         default: 0
    t.date     "instock_date"
    t.date     "outstock_date"
    t.integer  "days_instock"
    t.bigint   "vendorasin_id"
    t.integer  "user_id"
    t.datetime "created_at",                                                                                      null: false
    t.datetime "updated_at",                                                                                      null: false
    t.text     "item_name",                                limit: 65535
    t.text     "item_description",                         limit: 65535
    t.date     "open_date"
    t.string   "image_url"
    t.string   "product_id_type"
    t.text     "item_note",                                limit: 65535
    t.string   "item_condition"
    t.string   "fulfillment_channel"
    t.string   "listing_id"
    t.boolean  "is_invalid",                                                                      default: false, null: false
    t.integer  "bagger_number",                                                                   default: 0
    t.string   "sku_status",                                                                      default: ""
    t.float    "expected_fullfillment_fee",                limit: 24,                             default: 0.0
    t.float    "expected_order_handling_fee",              limit: 24,                             default: 0.0
    t.float    "expected_pick_pack_fee",                   limit: 24,                             default: 0.0
    t.float    "expected_referral_fee",                    limit: 24,                             default: 0.0
    t.float    "expected_weight_handling_fee",             limit: 24,                             default: 0.0
    t.float    "my_price",                                 limit: 24,                             default: 0.0
    t.string   "status"
    t.float    "total_fba_fee",                            limit: 24,                             default: 0.0
    t.float    "cost",                                     limit: 24,                             default: 0.0
    t.float    "profit",                                   limit: 24,                             default: 0.0
    t.float    "margin",                                   limit: 24,                             default: 0.0
    t.float    "min_price",                                limit: 24,                             default: 0.0
    t.float    "max_price",                                limit: 24,                             default: 0.0
    t.integer  "vendor_id"
    t.integer  "unsellable_quantity",                                                             default: 0
    t.float    "sales_velocity_for_1_days",                limit: 24,                             default: 0.0
    t.float    "sales_velocity_for_7_days",                limit: 24,                             default: 0.0
    t.float    "sales_velocity_for_30_days",               limit: 24,                             default: 0.0
    t.float    "sales_velocity_for_60_days",               limit: 24,                             default: 0.0
    t.float    "sales_velocity_for_90_days",               limit: 24,                             default: 0.0
    t.float    "sales_velocity_for_360_days",              limit: 24,                             default: 0.0
    t.integer  "re_order_amount_for_1_days",                                                      default: 0
    t.integer  "re_order_amount_for_7_days",                                                      default: 0
    t.integer  "re_order_amount_for_30_days",                                                     default: 0
    t.integer  "re_order_amount_for_60_days",                                                     default: 0
    t.integer  "re_order_amount_for_90_days",                                                     default: 0
    t.integer  "re_order_amount_for_360_days",                                                    default: 0
    t.integer  "item_available_in_inventory_for_1_days",                                          default: 0
    t.integer  "item_available_in_inventory_for_7_days",                                          default: 0
    t.integer  "item_available_in_inventory_for_30_days",                                         default: 0
    t.integer  "item_available_in_inventory_for_60_days",                                         default: 0
    t.integer  "item_available_in_inventory_for_90_days",                                         default: 0
    t.integer  "item_available_in_inventory_for_360_days",                                        default: 0
    t.integer  "stock_days_remaining_for_1_days",                                                 default: 0
    t.integer  "stock_days_remaining_for_7_days",                                                 default: 0
    t.integer  "stock_days_remaining_for_30_days",                                                default: 0
    t.integer  "stock_days_remaining_for_60_days",                                                default: 0
    t.integer  "stock_days_remaining_for_90_days",                                                default: 0
    t.integer  "stock_days_remaining_for_360_days",                                               default: 0
    t.integer  "excess_units_for_1_days",                                                         default: 0
    t.integer  "excess_units_for_7_days",                                                         default: 0
    t.integer  "excess_units_for_30_days",                                                        default: 0
    t.integer  "excess_units_for_60_days",                                                        default: 0
    t.integer  "excess_units_for_90_days",                                                        default: 0
    t.integer  "excess_units_for_360_days",                                                       default: 0
    t.integer  "final_fullfillable_quantity",                                                     default: 0
    t.integer  "pack_count",                                                                      default: 1
    t.boolean  "skip_from_calculation",                                                           default: false
    t.boolean  "stranded",                                                                        default: false
    t.integer  "quanity_to_be_expired_in_month"
    t.string   "stranded_reason"
    t.index ["cost"], name: "index_seller_skus_on_cost", using: :btree
    t.index ["margin"], name: "index_seller_skus_on_margin", using: :btree
    t.index ["profit"], name: "index_seller_skus_on_profit", using: :btree
    t.index ["sku"], name: "index_seller_skus_on_sku", using: :btree
    t.index ["status"], name: "index_seller_skus_on_status", using: :btree
    t.index ["user_id", "sku"], name: "index_seller_skus_on_user_id_and_sku", unique: true, using: :btree
    t.index ["user_id"], name: "index_seller_skus_on_user_id", using: :btree
    t.index ["vendorasin_id"], name: "index_seller_skus_on_vendorasin_id", using: :btree
  end

  create_table "ship_cus_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "inbound_shipment_id"
    t.string   "invoice_name",                               null: false
    t.datetime "created_at",                                 null: false
    t.datetime "updated_at",                                 null: false
    t.datetime "paid_date"
    t.float    "box_charges",         limit: 24
    t.integer  "new_box_count",                  default: 0
    t.index ["inbound_shipment_id"], name: "index_ship_cus_invoices_on_inbound_shipment_id", using: :btree
  end

  create_table "shipment_invoice_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "title"
    t.string   "vendor_sku"
    t.string   "upc"
    t.integer  "quantity",                            default: 0
    t.integer  "quantity_in_case",                    default: 0
    t.float    "cost",                     limit: 24, default: 0.0
    t.float    "total_price",              limit: 24, default: 0.0
    t.boolean  "include_cost",                        default: true
    t.integer  "pack_quantity",                       default: 0
    t.integer  "shipment_invoice_id"
    t.datetime "created_at",                                         null: false
    t.datetime "updated_at",                                         null: false
    t.integer  "inbound_shipment_item_id"
    t.integer  "single",                              default: 0
    t.boolean  "include_prep_fee",                    default: true
  end

  create_table "shipment_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "name"
    t.string   "shipment_id"
    t.string   "fulfillment_center_id"
    t.string   "ship_to"
    t.string   "bill_to"
    t.float    "new_boxes",             limit: 24, default: 0.0
    t.float    "pallete_labels",        limit: 24, default: 0.0
    t.float    "pallets",               limit: 24, default: 0.0
    t.float    "box_labels",            limit: 24, default: 0.0
    t.float    "mix_2d_labels",         limit: 24, default: 0.0
    t.integer  "sold_as_set_count",                default: 0
    t.float    "discount",              limit: 24, default: 0.0
    t.float    "tax_rate",              limit: 24, default: 0.0
    t.float    "shipping_handling_fee", limit: 24, default: 0.0
    t.integer  "inbound_shipment_id"
    t.datetime "created_at",                                       null: false
    t.datetime "updated_at",                                       null: false
    t.datetime "paid_date"
    t.string   "shipment_name"
    t.float    "warehouse_charges",     limit: 24
    t.datetime "approval_date"
    t.string   "stripe_charge_id"
    t.datetime "payment_requested_at"
    t.boolean  "default_source_bank",              default: false
    t.string   "source_last_four"
    t.float    "chargeable_total",      limit: 24
    t.boolean  "declined",                         default: false
    t.boolean  "archived",                         default: false
    t.date     "bol_date"
    t.string   "notes"
    t.string   "qb_charge_id"
  end

  create_table "shipment_locations", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name"
    t.integer  "location_number"
    t.integer  "inbound_shipment_id"
    t.datetime "created_at",          null: false
    t.datetime "updated_at",          null: false
    t.integer  "user_id"
    t.integer  "assigned_by"
    t.index ["inbound_shipment_id"], name: "index_shipment_locations_on_inbound_shipment_id", using: :btree
    t.index ["user_id"], name: "index_shipment_locations_on_user_id", using: :btree
  end

  create_table "skynet_id_types", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
  end

  create_table "skynet_statuses", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name"
    t.index ["name"], name: "index_skynet_statuses_on_name", unique: true, using: :btree
  end

  create_table "skynets", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "task_id"
    t.string   "inputfileurl"
    t.string   "inputfilename"
    t.string   "idheadername",      default: "ID"
    t.string   "costheadername",    default: "COST"
    t.string   "skuheadername",     default: "SKU"
    t.boolean  "getestimatesales",  default: true
    t.boolean  "getisamazonsale",   default: true
    t.string   "webhookprogress"
    t.integer  "user_id"
    t.integer  "vendor_id"
    t.integer  "skynet_id_type_id"
    t.datetime "created_at",                         null: false
    t.datetime "updated_at",                         null: false
    t.string   "outputfileurl"
    t.string   "statusmessage"
    t.integer  "skynet_status_id"
    t.integer  "percent",           default: 0
    t.index ["inputfileurl"], name: "index_skynets_on_inputfileurl", unique: true, using: :btree
    t.index ["skynet_id_type_id"], name: "index_skynets_on_skynet_id_type_id", using: :btree
    t.index ["skynet_status_id"], name: "index_skynets_on_skynet_status_id", using: :btree
    t.index ["task_id"], name: "index_skynets_on_task_id", unique: true, using: :btree
    t.index ["user_id"], name: "index_skynets_on_user_id", using: :btree
    t.index ["vendor_id"], name: "index_skynets_on_vendor_id", using: :btree
  end

  create_table "staging_inventories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.bigint   "stageable_id"
    t.string   "stageable_type"
    t.integer  "quantity",       default: 0
    t.datetime "created_at",                 null: false
    t.datetime "updated_at",                 null: false
    t.integer  "vendoritem_id"
    t.index ["stageable_type", "stageable_id"], name: "index_staging_inventories_on_stageable_type_and_stageable_id", using: :btree
    t.index ["vendoritem_id"], name: "index_staging_inventories_on_vendoritem_id", using: :btree
  end

  create_table "storage_invoice_line_items", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "location_id"
    t.integer  "storage_invoice_id"
    t.string   "month"
    t.string   "year"
    t.datetime "created_at",                        null: false
    t.datetime "updated_at",                        null: false
    t.boolean  "in_use",             default: true
    t.index ["location_id"], name: "index_storage_invoice_line_items_on_location_id", using: :btree
    t.index ["storage_invoice_id"], name: "index_storage_invoice_line_items_on_storage_invoice_id", using: :btree
  end

  create_table "storage_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "name"
    t.integer  "user_id"
    t.string   "status"
    t.string   "month"
    t.string   "year"
    t.datetime "approval_date"
    t.datetime "paid_at"
    t.datetime "created_at",                                      null: false
    t.datetime "updated_at",                                      null: false
    t.string   "stripe_charge_id"
    t.datetime "payment_requested_at"
    t.boolean  "default_source_bank",             default: false
    t.string   "source_last_four"
    t.float    "chargeable_total",     limit: 24
    t.boolean  "declined",                        default: false
    t.integer  "warehouse_id"
    t.string   "qb_charge_id"
    t.index ["user_id"], name: "index_storage_invoices_on_user_id", using: :btree
    t.index ["warehouse_id"], name: "index_storage_invoices_on_warehouse_id", using: :btree
  end

  create_table "subscription_informations", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "plan_type"
    t.float    "amount",                   limit: 24
    t.datetime "initiation_date"
    t.datetime "current_cycle_start"
    t.datetime "current_cycle_end"
    t.string   "previous_subscription_id"
    t.datetime "trial_start"
    t.datetime "trial_end"
    t.string   "status"
    t.boolean  "trial_ended",                         default: true
    t.integer  "user_id"
    t.datetime "created_at",                                         null: false
    t.datetime "updated_at",                                         null: false
  end

  create_table "subscription_invoices", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "invoice_name"
    t.string   "description"
    t.string   "stripe_id"
    t.integer  "user_id"
    t.float    "amount_due",                limit: 24
    t.float    "amount_paid",               limit: 24
    t.string   "invoice_type"
    t.datetime "invoice_from"
    t.datetime "invoice_to"
    t.string   "status"
    t.datetime "created_at",                                           null: false
    t.datetime "updated_at",                                           null: false
    t.boolean  "skip_failure_notification",            default: false
    t.index ["invoice_name"], name: "index_subscription_invoices_on_invoice_name", using: :btree
    t.index ["status"], name: "index_subscription_invoices_on_status", using: :btree
    t.index ["stripe_id"], name: "index_subscription_invoices_on_stripe_id", unique: true, using: :btree
    t.index ["user_id"], name: "index_subscription_invoices_on_user_id", using: :btree
  end

  create_table "subscriptions", id: :integer, force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string  "subscriptionid"
    t.integer "amount"
    t.string  "interval"
    t.integer "created"
    t.index ["subscriptionid"], name: "index_subscriptions_on_subscriptionid", unique: true, using: :btree
  end

  create_table "supply_details", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "asin"
    t.string   "latest_available_to_pick_timepoint_type"
    t.datetime "latest_available_to_pick_date_time"
    t.string   "earliest_available_to_pick_timepoint_type"
    t.datetime "earliest_available_to_pick_date_time"
    t.float    "latest_available_to_pick_currency_amount",   limit: 24
    t.float    "earliest_available_to_pick_currency_amount", limit: 24
    t.string   "supply_type"
    t.integer  "quantity"
    t.integer  "inventory_supply_list_id"
    t.datetime "created_at",                                            null: false
    t.datetime "updated_at",                                            null: false
    t.index ["inventory_supply_list_id"], name: "index_supply_details_on_inventory_supply_list_id", using: :btree
  end

  create_table "trackings", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "tracking_number"
    t.integer  "transport_content_id"
    t.datetime "created_at",           null: false
    t.datetime "updated_at",           null: false
  end

  create_table "transport_contents", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "amazon_shipment_id"
    t.string   "shipment_type"
    t.string   "name"
    t.integer  "outbound_shipments_id"
    t.boolean  "delivery_by_amazon",                default: true
    t.string   "carrier"
    t.string   "tracking_id"
    t.string   "email"
    t.string   "phone"
    t.string   "fax"
    t.string   "box_count"
    t.string   "frieght_class"
    t.date     "frieght_read_date"
    t.float    "total_weight",           limit: 24
    t.float    "declared_value",         limit: 24
    t.string   "pro_number"
    t.datetime "created_at",                                        null: false
    t.datetime "updated_at",                                        null: false
    t.boolean  "uploaded_to_amazon",                default: false
    t.string   "status"
    t.float    "amazon_estimate",        limit: 24
    t.integer  "inbound_shipment_id"
    t.boolean  "bill_of_lading_enabled",            default: false
    t.integer  "pallete_count",                     default: 0
    t.datetime "void_deadline"
    t.float    "shipping_fee",           limit: 24
    t.string   "amazon_reference_id"
  end

  create_table "user_market_places", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer  "user_id"
    t.index ["user_id"], name: "index_user_market_places_on_user_id", using: :btree
  end

  create_table "user_table_sessions", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.integer  "user_id"
    t.string   "table_name"
    t.text     "state",      limit: 65535
    t.datetime "created_at",               null: false
    t.datetime "updated_at",               null: false
    t.index ["user_id", "table_name"], name: "index_user_table_sessions_on_user_id_and_table_name", unique: true, using: :btree
    t.index ["user_id"], name: "index_user_table_sessions_on_user_id", using: :btree
  end

  create_table "users", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "email",                                          default: "",              null: false
    t.string   "encrypted_password",                             default: "",              null: false
    t.string   "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.integer  "sign_in_count",                                  default: 0,               null: false
    t.datetime "current_sign_in_at"
    t.datetime "last_sign_in_at"
    t.string   "current_sign_in_ip"
    t.string   "last_sign_in_ip"
    t.datetime "created_at",                                                               null: false
    t.datetime "updated_at",                                                               null: false
    t.boolean  "active",                                         default: true
    t.integer  "role_id"
    t.integer  "company_id"
    t.string   "subscription_id"
    t.string   "mws_access_key_id"
    t.string   "mws_access_acces_key"
    t.string   "seller_id"
    t.string   "mws_access_token"
    t.string   "aws_api_key"
    t.string   "aws_api_secret_key"
    t.string   "aws_associate_tag"
    t.boolean  "mws_key_valid",                                  default: false
    t.string   "mws_market_place_id",                            default: "ATVPDKIKX0DER"
    t.string   "first_name",                                     default: "",              null: false
    t.string   "last_name",                                      default: "",              null: false
    t.string   "sku_prefix",                                     default: "",              null: false
    t.string   "warehouse_name"
    t.string   "warehouse_address_line1"
    t.string   "warehouse_address_line2"
    t.string   "warehouse_city"
    t.string   "warehouse_state_or_province_code"
    t.string   "warehouse_postal_code"
    t.string   "warehouse_country_code"
    t.string   "skynet_key",                                     default: ""
    t.boolean  "skynet_api_enabled",                             default: false
    t.string   "skynet_api_user_id"
    t.boolean  "financial_data_access",                          default: true
    t.boolean  "competitive_pricing_access",                     default: true
    t.boolean  "matching_product_access",                        default: true
    t.boolean  "lowest_offer_listing_access",                    default: true
    t.float    "warehouse_charges",                limit: 24,    default: 2.0
    t.float    "sold_as_set_charges",              limit: 24,    default: 0.18
    t.float    "mix_2d_labels_charges",            limit: 24,    default: 0.22
    t.float    "pallete_charges",                  limit: 24,    default: 15.0
    t.float    "pallete_label_charges",            limit: 24,    default: 0.18
    t.string   "stripe_id"
    t.string   "repricing_file_path"
    t.integer  "affiliate_manager_id"
    t.boolean  "is_affiliate_manager",                           default: false
    t.string   "stripe_subscription_id"
    t.boolean  "valid_subscription",                             default: true
    t.string   "bqool_file_path"
    t.string   "coupon_code"
    t.integer  "warehouse_manager_id"
    t.integer  "warehouse_id"
    t.float    "additional_cost",                  limit: 24,    default: 0.0
    t.string   "distro_stripe_id"
    t.float    "credit_amount",                    limit: 24
    t.integer  "lms_student_id"
    t.boolean  "is_walmart_plus_account",                        default: false
    t.string   "qb_customer_id"
    t.string   "default_qb_source_id"
    t.string   "distro_qb_customer_id"
    t.string   "distro_default_qb_card_id"
    t.string   "default_qb_source_type"
    t.datetime "trial_start_at"
    t.integer  "trial_subscription_id"
    t.text     "users_data",                       limit: 65535
    t.string   "walmart_consumer_key"
    t.string   "walmart_secret_key"
    t.string   "referral_code"
    t.integer  "referral_id"
    t.boolean  "with_new_qb_account",                            default: false
    t.integer  "profit_percentage",                              default: 30
    t.string   "informed_marketplace_id"
    t.boolean  "informed_api_key_flag",                          default: false
    t.string   "auto_ordering_auth_token"
    t.integer  "unverified_order_items_count",                   default: 0
    t.index ["affiliate_manager_id"], name: "index_users_on_affiliate_manager_id", using: :btree
    t.index ["company_id"], name: "index_users_on_company_id", using: :btree
    t.index ["email"], name: "index_users_on_email", unique: true, using: :btree
    t.index ["referral_id"], name: "index_users_on_referral_id", using: :btree
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true, using: :btree
    t.index ["role_id"], name: "index_users_on_role_id", using: :btree
  end

  create_table "vendor_categories", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string "name", null: false
    t.index ["name"], name: "index_vendor_categories_on_name", unique: true, using: :btree
  end

  create_table "vendorasins", id: :bigint, force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.string   "asin"
    t.integer  "brand_id"
    t.text     "name",                     limit: 16777215
    t.integer  "salesrank"
    t.integer  "packagequantity",                                                    default: 1
    t.decimal  "buyboxprice",                               precision: 64, scale: 2, default: "0.0"
    t.decimal  "referenceoffer",                            precision: 64, scale: 2
    t.string   "referenceoffertype"
    t.decimal  "fbafee",                                    precision: 64, scale: 2, default: "0.0"
    t.decimal  "storagefee",                                precision: 64, scale: 2, default: "0.0"
    t.decimal  "variableclosingfee",                        precision: 64, scale: 2, default: "0.0"
    t.decimal  "commissionpct",                             precision: 10,           default: 0
    t.decimal  "commissiionfee",                            precision: 64, scale: 2, default: "0.0"
    t.decimal  "inboundshipping",                           precision: 64, scale: 2
    t.decimal  "salespermonth",                             precision: 10,           default: 0
    t.integer  "totaloffers",                                                        default: 0
    t.integer  "fbaoffers",                                                          default: 0
    t.integer  "fbmoffers",                                                          default: 0
    t.decimal  "lowestfbaoffer",                            precision: 64, scale: 2, default: "0.0"
    t.decimal  "lowestfbmoffer",                            precision: 64, scale: 2, default: "0.0"
    t.boolean  "isbuyboxfba",                                                        default: false
    t.integer  "product_type_id"
    t.integer  "ranked_category_id"
    t.decimal  "weight",                                    precision: 64, scale: 2
    t.decimal  "length",                                    precision: 64, scale: 2
    t.decimal  "width",                                     precision: 64, scale: 2
    t.decimal  "height",                                    precision: 64, scale: 2
    t.datetime "created_at",                                                                         null: false
    t.datetime "updated_at",                                                                         null: false
    t.integer  "product_groups_id"
    t.decimal  "packagewidth",                              precision: 64, scale: 2
    t.decimal  "packageheight",                             precision: 64, scale: 2
    t.decimal  "packagelength",                             precision: 64, scale: 2
    t.decimal  "packageweight",                             precision: 64, scale: 2
    t.text     "notes",                    limit: 16777215
    t.decimal  "review",                                    precision: 10,           default: 0
    t.integer  "numreview",                                                          default: 0
    t.boolean  "amazonoffer",                                                        default: false
    t.decimal  "totalfbafee",                               precision: 64, scale: 2, default: "0.0"
    t.string   "mpn",                                                                default: ""
    t.string   "ean",                                                                default: ""
    t.string   "upc",                                                                default: ""
    t.boolean  "invalidid",                                                          default: false
    t.integer  "fetched",                                                            default: 1
    t.boolean  "amazon_selling",                                                     default: false
    t.string   "bbp_seller"
    t.string   "small_image"
    t.string   "medium_image"
    t.string   "large_image"
    t.string   "manufacturer"
    t.integer  "manufacturer_minimum_age"
    t.string   "inner_category"
    t.string   "inner_category_id"
    t.string   "outer_category"
    t.string   "outer_category_id"
    t.float    "sales_rank_30_drop_pct",   limit: 24,                                default: 0.0
    t.float    "sales_rank_90_drop_pct",   limit: 24,                                default: 0.0
    t.float    "amazon_current",           limit: 24,                                default: 0.0
    t.float    "amazon_30_avg",            limit: 24,                                default: 0.0
    t.float    "amazon_60_avg",            limit: 24,                                default: 0.0
    t.float    "amazon_180_avg",           limit: 24,                                default: 0.0
    t.float    "new_current",              limit: 24,                                default: 0.0
    t.float    "new_30_avg",               limit: 24,                                default: 0.0
    t.float    "new_60_avg",               limit: 24,                                default: 0.0
    t.float    "new_180_avg",              limit: 24,                                default: 0.0
    t.float    "bbp_30_drop_pct",          limit: 24,                                default: 0.0
    t.float    "bbp_90_drop_pct",          limit: 24,                                default: 0.0
    t.float    "reference_offer",          limit: 24,                                default: 0.0
    t.string   "reference_offer_type",     limit: 200,                               default: ""
    t.string   "availability_amazon",      limit: 25,                                default: ""
    t.string   "isbn"
    t.string   "prep_instructions"
    t.string   "dm_status"
    t.text     "dm_message",               limit: 65535
    t.index ["asin"], name: "index_vendorasins_on_asin", unique: true, using: :btree
    t.index ["brand_id"], name: "index_vendorasins_on_brand_id", using: :btree
    t.index ["ean"], name: "index_vendorasins_on_ean", using: :btree
    t.index ["isbn"], name: "index_vendorasins_on_isbn", using: :btree
    t.index ["mpn"], name: "index_vendorasins_on_mpn", using: :btree
    t.index ["product_groups_id"], name: "index_vendorasins_on_product_groups_id", using: :btree
    t.index ["product_type_id"], name: "index_vendorasins_on_product_type_id", using: :btree
    t.index ["ranked_category_id"], name: "index_vendorasins_on_ranked_category_id", using: :btree
    t.index ["upc"], name: "index_vendorasins_on_upc", using: :btree
  end

  create_table "vendoritems", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci" do |t|
    t.decimal  "cost",                              precision: 64, scale: 2, default: "0.0", null: false
    t.text     "vendortitle",      limit: 16777215
    t.bigint   "vendorasin_id"
    t.integer  "vendor_id"
    t.string   "asin",             limit: 11
    t.string   "upc",              limit: 20
    t.string   "isbn"
    t.string   "ean"
    t.datetime "created_at",                                                                 null: false
    t.datetime "updated_at",                                                                 null: false
    t.string   "vendorsku",        limit: 120,                               default: ""
    t.integer  "packcount",                                                  default: 1
    t.bigint   "seller_sku_id"
    t.string   "pre_defined_sku"
    t.decimal  "min_price",                         precision: 10, scale: 2, default: "0.0"
    t.decimal  "max_price",                         precision: 10, scale: 2, default: "0.0"
    t.text     "item_description", limit: 16777215
    t.integer  "case_quantity"
    t.float    "inbound_fee",      limit: 24
    t.float    "catalog_cost",     limit: 24,                                default: 0.0
    t.index ["asin", "upc"], name: "index_vendoritems_on_asin_and_upc", using: :btree
    t.index ["case_quantity"], name: "index_vendoritems_on_case_quantity", using: :btree
    t.index ["seller_sku_id"], name: "index_vendoritems_on_seller_sku_id", using: :btree
    t.index ["vendor_id"], name: "index_vendoritems_on_vendor_id", using: :btree
    t.index ["vendorasin_id", "vendor_id"], name: "index_vendoritems_on_vendorasin_id_and_vendor_id", unique: true, using: :btree
    t.index ["vendorasin_id"], name: "index_vendoritems_on_vendorasin_id", using: :btree
    t.index ["vendorsku"], name: "index_vendoritems_on_vendorsku", using: :btree
  end

  create_table "vendors", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "name"
    t.string   "addressline1"
    t.string   "addressline2"
    t.string   "city"
    t.string   "zipcode"
    t.string   "state"
    t.string   "account_number"
    t.string   "contact"
    t.string   "title"
    t.string   "phone"
    t.string   "email"
    t.string   "website"
    t.boolean  "dropship"
    t.boolean  "crossdock"
    t.string   "login"
    t.string   "password"
    t.string   "ref_name"
    t.string   "ref_title"
    t.string   "ref_phone"
    t.string   "ref_email"
    t.string   "ref_fax"
    t.string   "ship_fba"
    t.string   "ship_ltl"
    t.string   "sticker_unit"
    t.string   "ship_tier"
    t.string   "tier_price"
    t.string   "cc_tran"
    t.integer  "leadtime",                             default: 14
    t.integer  "user_id"
    t.integer  "vendor_category_id"
    t.boolean  "inactive",                             default: false
    t.string   "supplier_prefix",                      default: ""
    t.datetime "po_refresh_at"
    t.string   "file_as_po_name"
    t.integer  "po_order_skus_info"
    t.integer  "auto_po_order_skus_info"
    t.integer  "po_order_qty_info"
    t.integer  "auto_po_order_qty_info"
    t.float    "po_order_costs_info",       limit: 24
    t.float    "auto_po_order_costs_info",  limit: 24
    t.float    "po_order_profit_info",      limit: 24
    t.float    "auto_po_order_profit_info", limit: 24
    t.string   "account_status"
    t.index ["user_id"], name: "index_vendors_on_user_id", using: :btree
    t.index ["vendor_category_id"], name: "index_vendors_on_vendor_category_id", using: :btree
  end

  create_table "visitors", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "user_name"
    t.string   "email"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "warehouse_vendors", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb3" do |t|
    t.string   "name"
    t.string   "supplier_code"
    t.string   "day_of_shipping"
    t.decimal  "minimum_order",        precision: 15, scale: 2, default: "0.0"
    t.string   "vendor_phone"
    t.string   "account_number"
    t.integer  "account_holder"
    t.string   "contact_name"
    t.string   "contact_email"
    t.string   "contact_phone_number"
    t.string   "website"
    t.string   "user_name"
    t.string   "password"
    t.integer  "payment_terms"
    t.integer  "shipment_terms"
    t.string   "catalog"
    t.integer  "user_id"
    t.datetime "created_at",                                                    null: false
    t.datetime "updated_at",                                                    null: false
    t.index ["name"], name: "index_warehouse_vendors_on_name", unique: true, using: :btree
    t.index ["user_id"], name: "index_warehouse_vendors_on_user_id", using: :btree
  end

  create_table "warehouses", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.string   "address_line_1"
    t.string   "address_line_2"
    t.string   "city"
    t.datetime "created_at",                        null: false
    t.datetime "updated_at",                        null: false
    t.integer  "user_id"
    t.string   "zipcode"
    t.string   "state_or_province"
    t.boolean  "owner_warehouse",   default: false
    t.string   "title"
    t.string   "country"
  end

  create_table "work_order_details", force: :cascade, options: "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci" do |t|
    t.integer  "received_quantity",       default: 0
    t.integer  "in_shipment_quantity",    default: 0
    t.datetime "created_at",                          null: false
    t.datetime "updated_at",                          null: false
    t.integer  "original_work_order_ref"
  end

  add_foreign_key "affiliate_daily_performances", "users"
  add_foreign_key "affiliate_invoices", "users"
  add_foreign_key "location_logs", "locations"
  add_foreign_key "location_logs", "users"
  add_foreign_key "staging_inventories", "vendoritems"
  add_foreign_key "storage_invoice_line_items", "locations"
  add_foreign_key "storage_invoice_line_items", "storage_invoices"
end
