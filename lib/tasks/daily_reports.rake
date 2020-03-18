namespace :reports do
  desc "Runs Daily reports"
  task run_daily: :environment do
    GlobalRequestReportWorker.perform_async('DAILY')
  end

  desc "Affiliate Daily Email"
  task affiliates_stats_to_manager: :environment do
    User.affiliate_managers.includes(:affiliates).each do |manager|
      affiliates_data = []
      manager.affiliates.each do |affiliate|
        sales_data = affiliate.sales_data(Date.current, Date.current)
        affiliates_data << {full_name: affiliate.full_name, email: affiliate.email, sales_data: sales_data} if sales_data[:sales_unit] > 0
      end
      UserMailer.affiliates_stats_for_manager(manager, affiliates_data).deliver_now
    end
  end
end

# @affiliates_data = []
# User.affiliate_managers.includes(:affiliates).limit(1).each do |manager|
#   manager.affiliates.each do |affiliate|
#     sales_data = affiliate.sales_data(Date.yesterday, Date.yesterday)
#     @affiliates_data << {full_name: affiliate.full_name, email: affiliate.email, sales_data: sales_data}
#   end
# end
# manager = User.find(998)
# affiliates_data = [{:full_name=>"Ryan Dickson",
#   :email=>"thedicksons5485@gmail.com",
#   :sales_data=>{:sales_unit=>2, :sales_cost=>37.989999771118164, :cost=>15.839999914169312, :profit_with_cost=>4.849999666213989, :prep_fee=>2.16}},
#  {:full_name=>"Randall Lovett",
#   :email=>"randalllovettllc@gmail.com",
#   :sales_data=>{:sales_unit=>1, :sales_cost=>19.6299991607666, :cost=>6.559999942779541, :profit_with_cost=>6.8199992179870605, :prep_fee=>0.68}},
#  {:full_name=>"Sharon Kim", :email=>"support@kimdustriesllc.com", :sales_data=>{:sales_unit=>2, :sales_cost=>25.5, :cost=>12.5, :profit_with_cost=>2.2200002670288086, :prep_fee=>0.44}},
#  {:full_name=>"Jeffrey O'Shea",
#   :email=>"gracebaycapital@gmail.com",
#   :sales_data=>{:sales_unit=>1, :sales_cost=>12.390000343322754, :cost=>3.299999952316284, :profit_with_cost=>1.0500004291534424, :prep_fee=>1.48}},
#  {:full_name=>"George Rossano",
#   :email=>"enforme365@gmail.com",
#   :sales_data=>{:sales_unit=>3, :sales_cost=>49.470001220703125, :cost=>22.799999713897705, :profit_with_cost=>4.560000896453857, :prep_fee=>2.04}},
#  {:full_name=>"Gideon Walker",
#   :email=>"neosmatic@gmail.com",
#   :sales_data=>{:sales_unit=>1, :sales_cost=>17.530000686645508, :cost=>6.179999828338623, :profit_with_cost=>-1.8199992179870605, :prep_fee=>1.02}},
#  {:full_name=>"Jesse Regan",
#   :email=>"relaindustries@gmail.com",
#   :sales_data=>{:sales_unit=>3, :sales_cost=>72.23999786376953, :cost=>37.61999988555908, :profit_with_cost=>7.529997825622559, :prep_fee=>2.04}},
#  {:full_name=>"Chris Powell",
#   :email=>"cmpowell31@gmail.com",
#   :sales_data=>{:sales_unit=>1, :sales_cost=>11.930000305175781, :cost=>3.299999952316284, :profit_with_cost=>0.6600005626678467, :prep_fee=>1.48}},
#  {:full_name=>"Daniel Martinez",
#   :email=>"wedanielmartinez@gmail.com",
#   :sales_data=>{:sales_unit=>6, :sales_cost=>100.1399974822998, :cost=>40.860000252723694, :profit_with_cost=>12.619997382164001, :prep_fee=>4.540000000000001}},
#  {:full_name=>"Leslie Morrison", :email=>"leslie@articleeast.com", :sales_data=>{:sales_unit=>1, :sales_cost=>37.0, :cost=>22.450000762939453, :profit_with_cost=>4.09999942779541, :prep_fee=>0.22}},
#  {:full_name=>"Camille Marrero",
#   :email=>"milcaems@gmail.com",
#   :sales_data=>{:sales_unit=>1, :sales_cost=>5.659999847412109, :cost=>1.1100000143051147, :profit_with_cost=>0.21999990940093994, :prep_fee=>0.22}},
#  {:full_name=>"Steven Mayer",
#   :email=>"colorfulriseofphoenix@gmail.com",
#   :sales_data=>{:sales_unit=>17, :sales_cost=>261.24000358581543, :cost=>179.35000097751617, :profit_with_cost=>-36.65999886393547, :prep_fee=>9.6}}]
# UserMailer.affiliates_stats_for_manager(manager, affiliates_data).deliver_now
