namespace :proxy do
  desc "Update proxies"
  task :update_proxies, [:file_path] => :environment do |task, args|
    file_path = (args.file_path.blank?) ? 'public/proxies.csv' : args.file_path
    rows = File.readlines(file_path, encoding: 'ISO-8859-1')
    Proxy.delete_all
    rows.each do |row|
      ip, port, user, password = row.to_s.strip.split(':')
      if ip.present? && port.present?
        Proxy.where(ip: ip, port: port, user: user, password: password).first_or_create
      end
    end
  end
end
