namespace :financials do
  desc "Pulls daily inventory and syncs it with SKUs"
  task save_financial_data: :environment do
    users = User.where(mws_key_valid: true).each do |user|
      begin
        p "Starting job"
        SaveFinancialDataService.new(user).save_financial_report_data("list_financial_events", (Time.now - 170.days), (Time.now - 20.minutes))
      rescue => e
        p "Error for financials for user #{user.email} and error: #{e}"
      end
    end
    sleep 5.minutes
    GenerateCombinedDataService.new.generate_data
  end
end
