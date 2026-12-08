from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('pei', '0002_usuario_area'),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[
                migrations.RunSQL(
                    sql="ALTER TABLE pei_estudante ADD COLUMN IF NOT EXISTS ingresso varchar(20) NOT NULL DEFAULT '';",
                    reverse_sql="ALTER TABLE pei_estudante DROP COLUMN IF EXISTS ingresso;",
                ),
            ],
            state_operations=[
                migrations.AddField(
                    model_name='estudante',
                    name='ingresso',
                    field=models.CharField(blank=True, default='', max_length=20),
                ),
            ],
        ),
    ]
