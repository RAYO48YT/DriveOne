FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["DriveOne.Api/DriveOne.Api.csproj", "DriveOne.Api/"]
RUN dotnet restore "DriveOne.Api/DriveOne.Api.csproj"
COPY . .
WORKDIR "/src/DriveOne.Api"
RUN dotnet publish "DriveOne.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV DOTNET_USE_POLLING_FILE_WATCHER=true
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "DriveOne.Api.dll"]