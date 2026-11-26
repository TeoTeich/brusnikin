namespace CoreBackendService.Database;

public class DatabaseInitializationService(
    IDbContextFactory<AppDbContext> contextFactory,
    ILogger<DatabaseInitializationService> logger
) : IHostedService
{
    private readonly IDbContextFactory<AppDbContext> _contextFactory = contextFactory;
    private readonly ILogger<DatabaseInitializationService> _logger = logger;

    public async Task StartAsync(CancellationToken ct)
    {
        _logger.LogInformation("Starting database initialization ");

        using var _context = await _contextFactory.CreateDbContextAsync(ct);

        try
        {
            // check connection to db 
            if (!await _context.Database.CanConnectAsync(ct))
            {
                _logger.LogWarning("Unable to connect to a database. Creating a new db ");
            }

            // apply migrations while creating a new db if necessary 
            await _context.Database.MigrateAsync(ct);

            _logger.LogInformation("Database initialized successfully ");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occured during database initialization ");
            throw;
        }
    }

    public Task StopAsync(CancellationToken ct)
    {
        return Task.CompletedTask;
    }
}