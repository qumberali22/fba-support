class HighPackcountSkusNotificationService
  def send_notification
    users = User.joins(:seller_skus).where("seller_skus.pack_count > ? AND seller_skus.status IN (?)", 25, ["Active", "Inactive"])
    final_csv = CSV.generate do |csv|
      csv << ["User Name", "Email","SKU", "Asin", "Pack Count", "Cost"]
      users.each do |user|
        sskus = user.seller_skus.valid.where("seller_skus.pack_count > ?", 25)
        sskus.each do |ssku|
          csv << [user.full_name, user.email, ssku.sku, ssku&.vendorasin&.asin, ssku.pack_count, ssku.cost]
        end
      end
    end

    UserMailer.high_packcount_skus_notification(final_csv).deliver_now
  end
end