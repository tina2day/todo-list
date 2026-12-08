type TodoStatsProps = {
    total: number;
    completed: number;
};

export default function TodoStats({
    total,
    completed,
}: TodoStatsProps) {
    const active = total - completed;

    const progress = total === 0
    ? 0
    : completed === total
        ? 100
        : Math.min(99, Math.round((completed / total) * 100));

    const radius = 50;
    const circumference = 2 * Math.PI * radius;

    const offset =
        circumference - (progress / 100) * circumference;

    function getMessage() {
        if (total === 0) return "Время начинать!";
        if (completed === total) return "Все задачи выполнены!";
        if (progress >= 70) return "Почти у цели!";
        if (progress >= 40) return "Отличный темп!";
        if (completed > 0) return "Хорошее начало!";

        return "Всё получится!";
    }

    return (
        <section className="todo-stats">
            <div className="progress-overview">
                <div className="progress-content">
                    <span className="progress-caption">
                        Ваш прогресс
                    </span>

                    <h2>{getMessage()}</h2>

                    <p>
                        Выполнено: {completed} из {total}
                    </p>
                </div>

                <div
                    className="progress-ring"
                    role="progressbar"
                    aria-label="Прогресс выполнения задач"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <svg viewBox="0 0 120 120" aria-hidden="true">
                        <circle
                            className="ring-track"
                            cx="60"
                            cy="60"
                            r={radius}
                        />

                        <circle
                            className="ring-fill"
                            cx="60"
                            cy="60"
                            r={radius}
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            transform="rotate(-90 60 60)"
                            opacity={progress === 0 ? 0 : 1}
                        />
                    </svg>

                    <span className="ring-value">
                        {progress}%
                    </span>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <span className="stat-value">{total}</span>
                    <span className="stat-label">Всего задач</span>
                </div>

                <div className="stat-card">
                    <span className="stat-value">{active}</span>
                    <span className="stat-label">Активные</span>
                </div>

                <div className="stat-card">
                    <span className="stat-value">{completed}</span>
                    <span className="stat-label">Выполненные</span>
                </div>
            </div>
        </section>
    );
}