class DashboardCalculationsForUnitsService
    def stats_for_dashboard
        DashboardCalculationsForUnitsWorker.perform_async()
    end
  end