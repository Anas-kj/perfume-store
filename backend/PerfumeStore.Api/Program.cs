using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Common.Startup;
using PerfumeStore.Api.Features.Auth;
using PerfumeStore.Api.Features.Orders;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAppDatabase(builder.Configuration);
builder.Services.AddJwtAuth(builder.Configuration);
builder.Services.AddFrontendCors(builder.Configuration);
builder.Services.AddApiControllers();
builder.Services.AddSwaggerDocument();

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<OrderService>();

var app = builder.Build();

app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
    app.UseSwaggerPage();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

await app.MigrateAndSeedAsync();

app.Run();

public partial class Program;
