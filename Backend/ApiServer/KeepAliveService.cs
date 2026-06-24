using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System.Threading;
using System.Threading.Tasks;

namespace ApiServer;

public class KeepAliveService : BackgroundService
{
    private readonly ILogger<KeepAliveService> _logger;
    public KeepAliveService(ILogger<KeepAliveService> logger)
    {
        _logger = logger;
    }

    protected override Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("KeepAliveService started – delaying indefinitely until cancellation.");
        return Task.Delay(Timeout.Infinite, stoppingToken);
    }

    public override Task StopAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("KeepAliveService is stopping.");
        return base.StopAsync(stoppingToken);
    }
}
