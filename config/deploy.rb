# config valid for current version and patch releases of Capistrano
lock "~> 3.11.0"

set :application, "fba_support"
set :repo_url, "git@github.com:hassanakram/fba_support.git"

# Default branch is :master
# ask :branch, `git rev-parse --abbrev-ref HEAD`.chomp

# Default deploy_to directory is /var/www/my_app_name
set :deploy_to, "/home/ubuntu/apps/fba_support"

# Default value for :format is :airbrussh.
# set :format, :airbrussh

# You can configure the Airbrussh format using :format_options.
# These are the defaults.
# set :format_options, command_output: true, log_file: "log/capistrano.log", color: :auto, truncate: :auto

# Default value for :pty is false
# set :pty, true


# Default value for linked_dirs is []
set :linked_dirs, fetch(:linked_dirs, []).push('log', 'output_files', 'node_modules', 'public/reports', 'tmp/pids', 'tmp/cache', 'tmp/sockets', 'vendor/bundle', 'tmp/files', 'public/images', 'public/packs', 'public/skynets', 'public/temp', 'public/template', 'public/uploads/pending_po_index')

set :sidekiq_processes, 3
set :sidekiq_options_per_process, ["--queue default", "--queue low --queue mws --queue default", "--queue critical --queue file_uploads --queue finalize_files"]

# Default value for :linked_files is []
append :linked_files, "config/database.yml"
append :linked_files, "config/secrets.yml"
append :linked_files, "config/application.yml"
append :linked_files, "public/template/sample_po_template.csv"
append :linked_files, "public/proxies.csv"
append :linked_files, "public/VC_Feed.csv"
append :linked_files, ".env"

namespace :deploy do
  desc "Update crontab with whenever"
  task :update_cron do
    on roles(:app) do
      within current_path do
        execute :bundle, :exec, :whenever, "--update-crontab #{fetch(:application)} --set environment=#{fetch(:rails_env)}", "/home/ubuntu/apps/fba_support/current/config/schedule.rb"
      end
    end
  end

  after :finishing, :'deploy:update_cron'
  after :finishing, :'passenger:restart'
end

after 'deploy:publishing', 'systemd:sidekiq_restart:reload-or-restart'
after 'deploy:publishing', 'systemd:matching_product:reload-or-restart'
after 'deploy:publishing', 'systemd:lowest_price:reload-or-restart'
after 'deploy:publishing', 'systemd:jungle_scout:reload-or-restart'
after 'deploy:publishing', 'systemd:finalize_file_upload:reload-or-restart'
after 'deploy:publishing', 'systemd:fee_estimate:reload-or-restart'
after 'deploy:publishing', 'systemd:competitive_price:reload-or-restart'
after 'deploy:publishing', 'systemd:amazon_offers:reload-or-restart'
after 'deploy:publishing', 'systemd:categories_by_api:reload-or-restart'
after 'deploy:publishing', 'systemd:prep_fee_estimate:reload-or-restart'
#
# namespace :flock_assets do
#   desc "npm install"
#   task "install" do
#     on roles(:app) do
#       execute "cd #{release_path} && npm install"
#     end
#   end
# end
# after "bundler:install", "flock_assets:install"

set :pty, true

# Default value for linked_dirs is []
# append :linked_dirs, "log", "tmp/pids", "tmp/cache", "tmp/sockets", "public/system"

# Default value for default_env is {}
# set :default_env, { path: "/opt/ruby/bin:$PATH" }

# Default value for local_user is ENV['USER']
# set :local_user, -> { `git config user.name`.chomp }

# Default value for keep_releases is 5
# set :keep_releases, 5

# Uncomment the following to require manually verifying the host key before first deploy.
# set :ssh_options, verify_host_key: :secure
