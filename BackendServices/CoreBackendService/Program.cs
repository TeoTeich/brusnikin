var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();

var connectionString = builder.Configuration.GetConnectionString("PostgreSQL");

builder.Services.AddDbContextFactory<AppDbContext>(
    options => options
        .UseNpgsql(connectionString)
        .UseLazyLoadingProxies() 
);

// hosted services 
builder.Services.AddHostedService<DatabaseInitializationService>(sp =>
{
    var contextFactory = sp.GetRequiredService<IDbContextFactory<AppDbContext>>();
    var logger = sp.GetRequiredService<ILogger<DatabaseInitializationService>>();

    return new DatabaseInitializationService(contextFactory, logger);
});

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseSwagger();
app.UseExceptionHandler();
app.MapControllers();
app.MapHealthChecks("/health");

app.Run(); 