var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();

var routes = new[] {
    new RouteConfig()
    {
        RouteId = "core_backend_service_route",
        ClusterId = "core_backend_service_cluster",
        Match = new RouteMatch
        {
            Path = "api/{**catch-all}"
        }
    } 
};

var clusters = new[] {
    new ClusterConfig()
    {
        ClusterId = "core_backend_service_cluster",
        HealthCheck = new HealthCheckConfig
        {
            Active = new ActiveHealthCheckConfig
            {
                Enabled = true,
                Interval = TimeSpan.FromMinutes(1),
                Timeout = TimeSpan.FromSeconds(10),
                Policy = HealthCheckConstants.ActivePolicy.ConsecutiveFailures,
                Path = "/health",
                Query = "?foo=bar",
            }
        },
        Metadata = new Dictionary<string, string> { { ConsecutiveFailuresHealthPolicyOptions.ThresholdMetadataName, "5" } },
        Destinations = new Dictionary<string, DestinationConfig>(StringComparer.OrdinalIgnoreCase)
        {
            { "core_backend_service_destination1", new DestinationConfig() { Address = "http://corebackendservice:8080" } }
        }
    }
};

builder.Services.AddReverseProxy().LoadFromMemory(routes, clusters);

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/api/swagger/v1/swagger.json", "Core Backend Service");
});
app.MapReverseProxy();
app.MapHealthChecks("/health");

app.Run();
