# frozen_string_literal: true

# Class to send emails
class UserMailer < ApplicationMailer
  default from: 'info@sales.support'
  ADMIN_EMAIL = 'steven@sales.support'

  def welcome_email(email, message)
    @email = email
    @message = message
    # @url = 'www.fba.support/skynets/new'
    @url = 'sales.support/skynets/new'
    mail(to: @email, subject: @message)
  end

  def receive(email)
    page = Page.find_by(address: email.to.first)
    page.emails.create(subject: email.subject, body: email.body)
    return unless email.has_attachments?

    email.attachments.each do |attachment|
      page.attachments.create({
                                file: attachment,
                                description: email.subject
                              })
    end
  end

  def registration_confirmation(user)
    recipients  user.email
    from        'webmaster@example.com'
    subject     'Thank you for Registering'
    body        user: user
  end

  def contact_me(message)
    @body = message.body
    mail to: ADMIN_EMAIL,
         from: message.email,
         'Reply-to': message.email,
         subject: "Sales.Support question from #{message.name}"
  end

  def rollout_email_for_drop_ship_mapping(name, email)
    @name = name
    @email = email
    mail(to: get_to_address(@email), from: 'info@sales.support', subject: 'Authorization email')
  end

  def new_visitor_email(name, email, created_at)
    @name = name
    @email = email
    @created_at = created_at
    mail(to: get_to_address('steven@sales.support'), subject: 'New 3PL User Onboarded', reply_to: email)
  end

  def send_skynetnotification(user, skynet)
    @url = skynet.outputfileurl
    @status = skynet.skynet_status.name
    @message = 'Sales.Support file processing is done.'
    # mail to: user.email, from:  'kam@sales.support', 'Reply-to': ADMIN_EMAIL,
    # subject: 'Sales.Support file processing is done.'
    mail(to: user.email, subject: @message)
  end

  def send_signin_notification(email)
    attachments.inline['logo.png'] = File.read(Rails.root.join('app/assets/images/back/logo.png'))
    @url = 'https://calendly.com/fba-steve'
    @message = 'Sales.Support'
    # mail to: email, from:  "Steven Rozen<#{ADMIN_EMAIL}>", 'Reply-to': ADMIN_EMAIL, subject: "Sales.Support"
    mail(to: email, subject: @message)
  end

  def send_welcome_email(email)
    attachments.inline['logo.png'] = File.read(Rails.root.join('app/assets/images/back/logo.png'))
    # mail to: email, from:  "Steven Rozen<#{ADMIN_EMAIL}>",
    #  'Reply-to': ADMIN_EMAIL, subject: "Your Account is ready for USE! Start selling Wholesale Today!"
    @message = 'Your Account is ready for USE! Start selling Wholesale Today!'
    mail(to: email, subject: @message)
  end

  def send_invoice(email, pdf)
    attachments.inline['Invoice.pdf'] = pdf
    @message = 'Invoice is sent from Sales.Support'
    mail(to: email, subject: @message)
  end

  def send_error_message(email, action_request, message)
    @action_request = action_request
    @message = message
    mail(to: email, subject: 'Action failed')
  end

  def send_shipment_invoice(user, shipment_invoice_name)
    attachments["#{shipment_invoice_name}.pdf"] = File.read(Rails.root + "public/invoices/#{shipment_invoice_name}.pdf")
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: "Shipment Invoice for #{@user.full_name}")
  end

  def send_invalid_card_notification(user)
    @user = user
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Please Update your Card Details!')
  end

  def send_invalid_distro_card_notification(user)
    @user = user
    mail(to: 'steven@sales.support', cc: ['sina@sales.support'], from: 'info@sales.support',
         subject: 'Please Update Distro Card Details!')
  end

  def send_contact_information(contact_information)
    @contact_information = contact_information
    mail to: ADMIN_EMAIL, from: 'info@sales.support', 'Reply-to': contact_information.email,
         subject: "Sales.Support question from #{contact_information.name}"
  end

  def password_reset_for_affiliate(user)
    @user = user
    @token = @user.send(:set_reset_password_token)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: @user.email, from: 'info@sales.support', subject: 'Welcome to Affiliate Program!')
  end

  def trial_ending_soon(user)
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: 'Your trial is ending!')
  end

  def subscription_ended(user)
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: 'Subscription Ended!')
  end

  def trial_period_start(user)
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: 'Trial Period Starting!')
  end

  def payment_success_for_subscription(user, invoice_from, invoice_to)
    @user = user
    @invoice_from = invoice_from
    @invoice_to = invoice_to
    mail(to: @user.email, from: 'info@sales.support', subject: 'Subscription Payment Success!')
  end

  def payment_failure_for_subscription(user, invoice_from, invoice_to)
    @user = user
    @invoice_from = invoice_from
    @invoice_to = invoice_to
    mail(to: @user.email, from: 'info@sales.support', subject: 'Subscription Payment Failed!')
  end

  def payment_action_required(user)
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: 'Payment Action Required!')
  end

  def subscription_updated(user)
    @user = user
    mail(to: @user.email, from: 'info@sales.support', subject: 'Subscription Updated!')
  end

  def invoice_charged(user, invoices_data)
    @user = user
    @invoices_data = invoices_data
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Invoice Payment Success!')
  end

  def invoice_requested(user, invoices_data)
    @user = user
    @invoices_data = invoices_data
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Invoice Payment Requested!')
  end

  def shipment_invoice_failed(user, message, shipment_id)
    @user = user
    @message = message
    @shipment_id = shipment_id
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Invoice Payment Failed!')
  end

  def distro_charge_link(user, pending_po_index)
    @user = user
    @pending_po_index = pending_po_index
    mail(to: get_to_address(user.email), from: 'info@sales.support',
         subject: "Distro Payment for #{pending_po_index.formatted_po_name} Requested!")
  end

  def shipment_invoices_charge_stats(success_charged, failed_charged, unapproved, units_processed, received_csv, shipped_csv, gated_items_csv, warehouse_wise_work_orders_csv, stats_by_managers)
    @success_charged = success_charged
    @failed_charged = failed_charged
    @unapproved = unapproved
    @units_processed = units_processed
    @stats_by_managers = stats_by_managers
    attachments["received-#{Date.current}.csv"] = { mime_type: 'text/csv', content: received_csv }
    attachments["shipped-#{Date.current}.csv"] = { mime_type: 'text/csv', content: shipped_csv }
    attachments["gated-skus-#{Date.current}.csv"] = { mime_type: 'text/csv', content: gated_items_csv }
    attachments["warehouse-workorders-#{Date.current}.csv"] = { mime_type: 'text/csv', content: warehouse_wise_work_orders_csv }
    mail(to: get_to_address('steven@sales.support'), cc: get_to_address(['sina@sales.support', 'mike@sales.support']),
         bcc: 'zain.asif@qbatch.com', from: 'info@sales.support', subject: "Invoice Payment Stats For #{Date.current}")
  end

  def shipment_invoice_approved(user, shipment_invoice, invoice_name)
    attachments["#{invoice_name}.pdf"] = File.read(Rails.root + "public/invoices/#{invoice_name}.pdf")
    @user = user
    @shipment_invoice = shipment_invoice
    mail(to: get_to_address(user.email), from: 'info@sales.support', subject: 'Shipment Invoice Approved')
  end

  def get_to_address(emails)
    Rails.env == 'production' ? emails : ['zain.asif@qbatch.com', 'm.adeel@qbatch.com']
  end

  def invoice_closed(user, invoice, invoice_type)
    @invoice_type = invoice_type.titleize
    @invoice = invoice
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: user.email, from: 'info@sales.support', subject: "#{@invoice_type} Approved")
  end

  def invoice_payment_failed(user, message)
    @user = user
    @message = message
    mail(to: @user.email, from: 'info@sales.support', subject: 'Invoice Payment Failed!')
  end

  def invoice_charged_success(user, invoices_data, invoice_type)
    @user = user
    @invoices_data = invoices_data
    @invoice_type = invoice_type
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: @user.email, from: 'info@sales.support', subject: 'Invoice Payment Success!')
  end

  def shipment_fail_on_2d_barcode(user)
    @user = user
    attachments.inline['2d-barcode-info.png'] = File.read("#{Rails.root}/app/assets/images/step-3.png")
    mail(to: @user.email, from: 'info@sales.support', subject: 'Enrolle 2D Barcode')
  end

  def invoices_charge_stats(success_charged, failed_charged, invoice_type)
    @success_charged = success_charged
    @failed_charged = failed_charged
    @invoice_type = invoice_type
    mail(to: 'steven@sales.support', cc: ['sina@sales.support', 'mike@sales.support'], from: 'info@sales.support',
         subject: "#{invoice_type} Invoices Payment Stats ")
  end

  def order_received_notification(user, csv, file_name)
    @user = user
    attachments["#{file_name}.csv"] = { mime_type: 'text/csv', content: csv }
    attachments["#{file_name}.pdf"] = File.read(Rails.root + "public/po_received/#{file_name}.pdf")
    mail(to: user.email, from: 'noreply@sales.support', subject: 'Purchase Order confirmed!')
  end

  def shipment_labels_notification(user, file_path, to_emails, cc_emails)
    @user = user
    attachments['shipment-labels.zip'] = File.read(file_path)
    mail(to: to_emails, cc: cc_emails, from: 'noreply@sales.support', subject: 'Shipment Labels')
  end

  def affiliates_stats_for_manager(manager, affiliates_data)
    @manager = manager
    @affiliates_data = affiliates_data
    mail(to: get_to_address(manager.email), bcc: get_to_address('steven@sales.support'), from: 'info@sales.support',
         subject: "Affiliate Stats For #{Date.yesterday}")
  end

  def notify_total_mismatch(invoice, chargeable_total)
    @invoice = invoice
    @chargeable_total = chargeable_total
    mail(to: ['zain.asif@qbatch.com', 'waqas.awan@qbatch.com'], from: 'info@sales.support',
         subject: 'Total Mismatch notification')
  end

  def bundle_quantity_changed(old_bundle_quantity, pending_po, vendoritem, user)
    @vendoritem = vendoritem
    @pending_po = pending_po
    @old_bundle_quantity = old_bundle_quantity
    @user = user
    @old_margin = vendoritem.custom_margin(old_bundle_quantity)
    @new_margin = vendoritem.margin
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: 'steven@sales.support', cc: 'sina@sales.support', from: 'info@sales.support',
         subject: 'Your bundle quantity has changed !')
  end

  def shipment_mark_as_shipped_notification(user, sku_count, total_units, shipment_id)
    @user = user
    @sku_count = sku_count
    @total_units = total_units
    @shipment_id = shipment_id
    mail(to: get_to_address(user.email), from: 'info@sales.support', subject: 'Shipment Mark As Shipped')
  end

  def tracking_number_notification(user, pending_po_index, message)
    @user = user
    @pending_po_index = pending_po_index
    @message = message
    mail(to: get_to_address(user.email), from: 'info@sales.support', subject: 'Tracking Number Attached')
  end

  def invoice_attached_notification(user, pending_po_index)
    @user = user
    @pending_po_index = pending_po_index
    attachments["#{@pending_po_index.po_code || @pending_po_index.po_name}.pdf"] = File.read("#{pending_po_index.invoice_file.file.path}")
    mail(to: get_to_address(user.email), bcc: 'zain.asif@qbatch.com', from: 'info@sales.support',
         subject: 'Invoice attached to PO')
  end

  def financials_daily_log(file_path)
    mail.attachments['financials_daily_logs.csv'] = File.read(file_path)
    mail(to: ['zain.asif@qbatch.com'], from: 'info@sales.support', subject: 'Financials Report Log')
  end

  def high_packcount_skus_notification(skus_csv)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    attachments["high-packcount-skus-for-#{Date.current}.csv"] = { mime_type: 'text/csv', content: skus_csv }
    mail(to: get_to_address('sina@sales.support'), cc: get_to_address('steven@sales.support'),
         bcc: get_to_address('zain.asif@qbatch.com'), from: 'info@sales.support',
         subject: "Skus with High Pack Count for #{Date.current}")
  end

  def missing_cost_skus_notification(skus_csv)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    attachments["skus-with-missing_cost-for-#{Date.current}.csv"] = { mime_type: 'text/csv', content: skus_csv }
    mail(to: get_to_address('sina@sales.support'), cc: get_to_address('steven@sales.support'),
         from: 'info@sales.support', subject: "Skus with Missing Cost for #{Date.current}")
  end

  def send_reorder_stats(file_path)
    attachments["re-order-stats-for-#{Date.current}.csv"] = File.read(file_path)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address('steven@sales.support'),
         cc: get_to_address(['sina@sales.support', 'wesley@valiantfamily.co']),
         bcc: 'zain.asif@qbatch.com', from: 'info@sales.support', subject: "#{Date.current} SKUs for reorder")
  end

  def affiliate_invoices_generated(month, invoice_type, user)
    @month = month
    @invoice_type = invoice_type
    @user = user
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address(@user.email), bcc: 'zain.asif@qbatch.com', from: 'info@sales.support',
         subject: 'Affiliate Invoices Regenerated')
  end

  def item_added_to_work_order_by_is(user, seller_sku, asin, quantity, location)
    @user = user
    @seller_sku = seller_sku
    @asin = asin
    @quantity = quantity
    @location = location
    mail(to: get_to_address(@user.email), from: 'info@sales.support',
         subject: "#{Date.current} Item added to work order")
  end

  def affiliates_performance_report(manager_email, file_path)
    attachments["affiliates_performance_report_#{Date.current}.xlsx"] = File.read(file_path)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    mail(to: get_to_address(manager_email), cc: get_to_address('steven@sales.support'), bcc: ['zain.asif@qbatch.com'],
         from: 'info@sales.support', subject: 'Affiliates Performance Report')
  end

  def vendors_sales_report(email, file_path)
    attachments.inline['logo.png'] = File.read("#{Rails.root}/app/assets/images/logo-scroll.png")
    attachments["vendors_sales_report_#{Date.current}.xlsx"] = File.read(file_path)
    mail(to: get_to_address(email), cc: get_to_address('steven@sales.support'),
         bcc: ['zain.asif@qbatch.com', 'm.adeel@qbatch.com'], from: 'info@sales.support',
         subject: 'Vendors Sales Report')
  end

  def notify_recieving_blocked(user)
    @user = user
    affiliate_manager_email = user.affiliate_manager&.email
    mail(to: get_to_address(@user.email), cc: get_to_address(affiliate_manager_email), from: 'info@sales.support',
         subject: 'Sales Support Recieving Blocked!')
  end

  def notify_pending_items(items, user)
    @user = user
    @items = items
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Pending Items')
  end

  def notify_devs_about_missing_data(user, stripe_invoice, additional_price)
    @user = user
    @stripe_invoice = stripe_invoice
    @additional_price = additional_price
    mail(to: ['zain.asif@qbatch.com', 'waqas.awan@qbatch.com'], from: 'info@sales.support',
         subject: 'Missing Data which needs to be looked into regarding additional charge')
  end

  def sales_confirmation(user, ppoi, file_name)
    @user = user
    @ppoi = ppoi
    attachments["#{file_name}.pdf"] = File.read(Rails.root + "public/po_received/#{file_name}.pdf")
    mail(to: get_to_address(@user.email), from: 'noreply@sales.support', subject: 'Sales Confirmation On PO#!')
  end

  def warehouse_wise_receiving_or_missing_products(user, work_orders, received_and_missing_report)
    @user = user
    @work_orders = work_orders
    @missing_products = work_orders.select { |wo| wo.workable.missing.positive? }
    attachments['received_and_missing_report.xlsx'] = { mime_type: Mime::XLSX, content: received_and_missing_report }
    mail(to: get_to_address(@user.email), from: 'info@sales.support',
         subject: "Received and Missing Report #{Date.today}")
  end

  def feed_completion(feed)
    @feed = feed
    mail(to: @feed.mail_to, from: 'info@sales.support',
         subject: 'We finished processing your Purchase order. Its SAFE to order it now!')
  end

  def refresh_all_pos_completion(vendor, emails)
    @vendor = vendor
    mail(to: get_to_address(emails), from: 'info@sales.support', subject: 'Refresh Pos Completion')
  end

  def feed_processing_error(feed)
    @feed = feed
    @error_message = @feed.error_message
    mail(to: @feed.mail_to, from: 'info@sales.support', subject: 'Error in Feed Processing')
  end

  def feed_error_to_developers(feed, error_sku_create, result)
    @feed = feed
    @error_sku_create = error_sku_create
    @errored_skus = result[:error_skus] unless result.nil?
    mail(to: ['zain.asif@qbatch.com', 'waqas.awan@qbatch.com', 'qumber.ali@qbatch.com'], from: 'info@sales.support',
         subject: 'Error in Feed Processing (Developer Only)')
  end

  def enqueued_feeds(feeds)
    @feeds = feeds
    mail(to: ['zain.asif@qbatch.com'], from: 'info@sales.support', subject: 'Too many feeds still unprocessed')
  end

  def notify_for_lms_lifter(user)
    @user = user
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Login Credentials for Free FBA Course')
  end

  def stripe_acive_users(user)
    @user = user
    mail(to: get_to_address(@user.email), from: 'info@sales.support', subject: 'Notfication about Payments Sources!')
  end

  def notify_missing_lms_accounts(users)
    @users = users
    mail(to: ['zain.asif@qbatch.com', 'waqas.awan@qbatch.com', 'zain.asif@qbatch.com'], from: 'info@sales.support',
         subject: 'Login Credentials for Free FBA Course')
  end

  def drop_ship_stuck_items(user, total_stuck)
    @user = user
    @total_stuck = total_stuck
    mail(to: ['qumber.ali@qbatch.com', 'waqas.awan@qbatch.com', 'zain.asif@qbatch.com'], from: 'info@sales.support',
         subject: 'Drop Ship stuck items count')
  end

  def walmart_specific_error_notifier(user, total_stuck)
    @user = user
    @total_error_items = total_stuck
    mail(to: ['qumber.ali@qbatch.com', 'waqas.awan@qbatch.com', 'zain.asif@qbatch.com'], from: 'info@sales.support',
         subject: 'Drop Ship error items count')
  end

  def qb_exception_notifier(error_message)
    @error_message = error_message
    mail(to: ['qumber.ali@qbatch.com', 'waqas.awan@qbatch.com', 'zain.asif@qbatch.com'], from: 'info@sales.support',
         subject: 'Quickbook Exception Notifier')
  end

  def qb_daily_charge_stats(subscriptions, shipment_invoices, ppois)
    @subscriptions = subscriptions
    @shipment_invoices = shipment_invoices
    @ppois = ppois
    mail(to: ADMIN_EMAIL, from: 'info@sales.support', subject: 'Quickbook Daily Charge Stats!')
  end

  def qb_active_users_stats(users)
    @users = users
    mail(to: ADMIN_EMAIL, from: 'info@sales.support', subject: 'Quickbook Daily Active Users Stats!')
  end

  def qb_subscription_charge_failed_notifier(error_message, subscription)
    @error_message = error_message
    @subscription = subscription
    mail(to: ['qumber.ali@qbatch.com', 'waqas.awan@qbatch.com', 'zain.asif@qbatch.com'], from: 'info@sales.support',
         subject: 'Quickbook Subscription Charge Failed!')
  end

  def location_items_in_warehouse(user, location_items_records, quantities_in_warehouse_csv)
    @user = user
    @location_items_records = location_items_records
    attachments["#{@user.full_name}.csv"] = { mime_type: 'text/csv', content: quantities_in_warehouse_csv }
    mail(to: get_to_address(user.email), from: 'info@sales.support', subject: 'Items Waiting in Warehouses')
  end

  def pending_items_in_work_orders(user, work_orders_csv)
    @user = user
    attachments["#{@user.full_name}.csv"] = { mime_type: 'text/csv', content: work_orders_csv }
    mail(to: get_to_address(user.email), from: 'info@sales.support', subject: 'Your Sales.Support Inventory List')
  end
end
