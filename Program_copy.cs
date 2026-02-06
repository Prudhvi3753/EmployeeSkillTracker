using Employee_Skill_Tracker___Upskilling_Portal.Repositories.Implementations;
using Employee_Skill_Tracker___Upskilling_Portal.Repositories.Interfaces;
using Employee_Skill_Tracker___Upskilling_Portal.Services.Implementations;
using Employee_Skill_Tracker___Upskilling_Portal.Services.Interfaces;
using EmployeeSkillTracker.Api.Data;
using EmployeeSkillTracker.Api.Repositories.Implementations;
using EmployeeSkillTracker.Api.Repositories.Interfaces;
using EmployeeSkillTracker.Api.Services.Implementations;
using EmployeeSkillTracker.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// MySQL
builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseMySql(
        builder.Configuration.GetConnectionString("MySqlConnection"),
        ServerVersion.AutoDetect(builder.Configuration.GetConnectionString("MySqlConnection"))
    );
});

// Controllers
builder.Services.AddControllers();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Cache
builder.Services.AddMemoryCache();

// DI – Repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ISkillRepository, SkillRepository>();
builder.Services.AddScoped<IUserSkillRepository, UserSkillRepository>();
builder.Services.AddScoped<ICourseRepository, CourseRepository>();

// DI – Services
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ISkillService, SkillService>();
builder.Services.AddScoped<IRecommendationService, RecommendationService>();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
