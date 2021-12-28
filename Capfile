# Load DSL and set up stages
require "capistrano/setup"

# Include default deployment tasks
require "capistrano/deploy"


# This will add tasks to your deploy process
require "capistrano/rails"
require "capistrano/passenger"
require 'capistrano/rvm'
require "capistrano/yarn"
require "capistrano/bundler"
require 'capistrano/sidekiq'
require "whenever/capistrano"
require 'capistrano/maintenance'

# Load the SCM plugin appropriate to your project:
#
# require "capistrano/scm/hg"
# install_plugin Capistrano::SCM::Hg
# or
# require "capistrano/scm/svn"
# install_plugin Capistrano::SCM::Svn
# or
require "capistrano/scm/git"
install_plugin Capistrano::SCM::Git

require 'capistrano/systemd/multiservice'
install_plugin Capistrano::Systemd::MultiService.new_service('sidekiq_restart')
install_plugin Capistrano::Systemd::MultiService.new_service('matching_product')
install_plugin Capistrano::Systemd::MultiService.new_service('lowest_price')
install_plugin Capistrano::Systemd::MultiService.new_service('jungle_scout')
install_plugin Capistrano::Systemd::MultiService.new_service('finalize_file_upload')
install_plugin Capistrano::Systemd::MultiService.new_service('fee_estimate')
install_plugin Capistrano::Systemd::MultiService.new_service('competitive_price')
install_plugin Capistrano::Systemd::MultiService.new_service('categories_by_api')
install_plugin Capistrano::Systemd::MultiService.new_service('amazon_offers')
install_plugin Capistrano::Systemd::MultiService.new_service('prep_fee_estimate')

# Include tasks from other gems included in your Gemfile
#
# For documentation on these, see for example:
#
#   https://github.com/capistrano/rvm
#   https://github.com/capistrano/rbenv
#   https://github.com/capistrano/chruby
#   https://github.com/capistrano/bundler
#   https://github.com/capistrano/rails
#   https://github.com/capistrano/passenger
#
# require "capistrano/rvm"
# require "capistrano/rbenv"
# require "capistrano/chruby"
# require "capistrano/bundler"
require "capistrano/rails/assets"
require "capistrano/rails/migrations"
# require "capistrano/passenger"

# Load custom tasks from `lib/capistrano/tasks` if you have any defined
Dir.glob("lib/capistrano/tasks/*.rake").each { |r| import r }
