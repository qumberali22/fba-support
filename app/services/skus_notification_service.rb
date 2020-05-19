class SkusNotificationService
  def high_pack_count_skus_notification
    users = User.joins(:seller_skus).where("seller_skus.pack_count > ? AND seller_skus.status IN (?)", 25, ["Active", "Inactive"]).uniq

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

  def missing_cost_skus_notification
    users = User.joins(:seller_skus).where("seller_skus.status IN (?) AND seller_skus.skip_from_calculation = ? AND (seller_skus.cost = ? OR seller_skus.cost IS NULL)", ["Active", "Inactive"], false, 0).uniq

    final_csv = CSV.generate do |csv|
      csv << ["User Name", "Email","SKU", "Asin"]
      users.each do |user|
        sskus = user.seller_skus.valid.where('skip_from_calculation = ? AND (cost = ? OR cost IS NULL)', false, 0)
        sskus.each do |ssku|
          csv << [user.full_name, user.email, ssku.sku, ssku&.vendorasin&.asin]
        end
      end
    end

    UserMailer.missing_cost_skus_notification(final_csv).deliver_now
  end

end
