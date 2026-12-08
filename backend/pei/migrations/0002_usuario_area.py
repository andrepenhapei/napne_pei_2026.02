from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('pei', '0001_initial'),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunSQL(
                    sql="ALTER TABLE pei_usuario ADD COLUMN IF NOT EXISTS area varchar(150) NOT NULL DEFAULT '';",
                    reverse_sql="ALTER TABLE pei_usuario DROP COLUMN IF EXISTS area;",
                ),
            ],
            state_operations=[
                migrations.AddField(
                    model_name='usuario',
                    name='area',
                    field=models.CharField(blank=True, default='', max_length=150),
                ),
            ],
        ),
    ]
