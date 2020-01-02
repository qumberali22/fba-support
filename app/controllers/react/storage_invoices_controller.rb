class React::StorageInvoicesController < ApplicationController
    before_action :authenticate_admin

    def index
      @storage_invoices = StorageInvoice.all

      total_records = @storage_invoices.count
      render json: {
        storage_invoices: @storage_invoices,
        total_records: total_records
      }
    end

    def end_user
    end
  end
