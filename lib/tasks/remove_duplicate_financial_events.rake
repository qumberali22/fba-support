desc "Remove Duplicate Financial Records"
task remove_duplicate_financial_events: :environment do
  grouped_records = FinancialEvent.all.group_by{|model| [model.amazon_order_id, model.amount_type, model.posted_date, model.seller_sku_id, model.transaction_type, model.user_id, model.quantity, model.amount, model.currency_code, model.reconcile_status]}
  grouped_records.values.each do |duplicates|
    first_one = duplicates.shift
    puts "---------------Duplicate Record Destroyed"
    duplicates.each{|double| double.destroy}
  end
end
