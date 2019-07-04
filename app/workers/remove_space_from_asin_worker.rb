class RemoveSpaceFromAsinWorker
  include Sidekiq::Worker

  def perform()
    Vendorasin.where("asin like '% ' or asin like '% ' or asin like ' %'").find_each do |vendorasin|
      asin = vendorasin.asin
      new_asin = asin.gsub(/[^0-9a-z]/i, '')
      new_vendorasin = Vendorasin.where(:asin => new_asin).where.not(:id => vendorasin.id).first
      if new_vendorasin.nil?
        vendorasin.asin = new_asin
        vendorasin.save
      else
        Vendoritem.where(:vendorasin_id => vendorasin.id).update_all(:vendorasin_id => new_vendorasin.id, :asin => new_asin)
        SellerSku.where(:vendorasin_id => vendorasin.id).update_all(:vendorasin_id => new_vendorasin.id)
      end
    end

    Vendorasin.where("asin like '% ' or asin like '% ' or asin like ' %'").delete_all
  end
end
