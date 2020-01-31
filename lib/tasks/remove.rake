namespace :remove do
  desc "Removes 2 Months OLD logs"
  task old_logs: :environment do

    # REMOVING OLD REPORT LOG
    ReportLog.where('created_at <= ?', 60.days.ago).delete_all

    # REMOVING OLD VENDOR ITEMS WHICH DO NOT BELONG TO POS/PENDING POS/OUTBOUND SHIPMENTS/OLDER THAN 3 MONTHS
    items_with_pending_po = Vendoritem.joins(pending_pos: :outbound_shipments).ids.uniq
    items_with_pos = Vendoritem.joins(:po).ids
    items_in_staging_inventory = StagingInventory.all.map(&:vendoritem_id).reject(&:blank?).uniq
    items_to_be_deleted = Vendoritem.where.not(id: [items_with_pending_po, items_with_pos, items_in_staging_inventory].flatten).where('updated_at < ?', Time.now - 1.months).delete_all

    # REMOVING OLD ENTRIES AND MIDDLE TABLE OF OLD FILE UPLOAD ENTRIES
    Entry.where('updated_at <= ?', 15.days.ago).delete_all
    FileUploadEntry.where('updated_at <= ?', 15.days.ago).delete_all
    FileUpload.where('updated_at <= ?', 15.days.ago).delete_all

    # TODO: IDENTIFY MORE THINGS TO BE DELETED AND ADD THOSE IN THIS TASK
  end
end
