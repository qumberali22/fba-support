class UserStatWorkerService
  def stats_for_users
      UserStatWorker.perform_async()
  end
end