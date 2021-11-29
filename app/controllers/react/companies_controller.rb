# frozen_string_literal: true

class React::CompaniesController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_mws_keys, :check_company

    def index

    end
    def show

    end
  end
