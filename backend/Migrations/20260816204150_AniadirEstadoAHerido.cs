using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AniadirEstadoAHerido : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Resuelto",
                table: "Heridos");

            migrationBuilder.AddColumn<string>(
                name: "Estado",
                table: "Heridos",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Estado",
                table: "Heridos");

            migrationBuilder.AddColumn<bool>(
                name: "Resuelto",
                table: "Heridos",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }
    }
}
