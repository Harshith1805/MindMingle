import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createReminder, updateReminder, deleteReminder } from '../../features/reminders/remindersSlice';
import Button from '../Common/Button';
import './ReminderWidget.css';

const ReminderWidget = ({ compact = false }) => {
    const dispatch = useDispatch();
    const { reminders, isLoading } = useSelector((state) => state.reminders);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        time: '09:00',
        frequency: 'daily'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return;

        dispatch(createReminder(formData)).then(() => {
            setFormData({ title: '', time: '09:00', frequency: 'daily' });
            setShowForm(false);
        });
    };

    const handleToggle = (reminder) => {
        dispatch(updateReminder({
            id: reminder._id,
            data: { isActive: !reminder.isActive }
        }));
    };

    const handleDelete = (id) => {
        dispatch(deleteReminder(id));
    };

    const formatTime = (time) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    if (compact) {
        return (
            <div className="reminder-widget compact">
                {reminders.length > 0 ? (
                    <ul className="reminder-list">
                        {reminders.slice(0, 3).map((reminder) => (
                            <li key={reminder._id} className={`reminder-item ${!reminder.isActive ? 'inactive' : ''}`}>
                                <span className="reminder-icon">⏰</span>
                                <span className="reminder-title">{reminder.title}</span>
                                <span className="reminder-time">{formatTime(reminder.time)}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="empty-state">No reminders set</p>
                )}
                <Button
                    size="small"
                    variant="outline"
                    fullWidth
                    onClick={() => setShowForm(true)}
                >
                    + Add Reminder
                </Button>

                {showForm && (
                    <div className="reminder-form-overlay" onClick={() => setShowForm(false)}>
                        <form className="reminder-form" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
                            <h3>New Reminder</h3>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g., Morning meditation"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Time</label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Frequency</label>
                                <select
                                    value={formData.frequency}
                                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekdays">Weekdays</option>
                                    <option value="weekends">Weekends</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>
                            <div className="form-actions">
                                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                                <Button type="submit" loading={isLoading}>Save</Button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="reminder-widget">
            <div className="reminder-header">
                <h2>Reminders</h2>
                <Button size="small" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ Add'}
                </Button>
            </div>

            {showForm && (
                <form className="reminder-form-inline" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Reminder title"
                        required
                    />
                    <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        required
                    />
                    <select
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    >
                        <option value="daily">Daily</option>
                        <option value="weekdays">Weekdays</option>
                        <option value="weekends">Weekends</option>
                        <option value="weekly">Weekly</option>
                    </select>
                    <Button type="submit" size="small" loading={isLoading}>Save</Button>
                </form>
            )}

            {reminders.length > 0 ? (
                <ul className="reminder-list full">
                    {reminders.map((reminder) => (
                        <li key={reminder._id} className={`reminder-item ${!reminder.isActive ? 'inactive' : ''}`}>
                            <button
                                className={`reminder-toggle ${reminder.isActive ? 'active' : ''}`}
                                onClick={() => handleToggle(reminder)}
                                aria-label={reminder.isActive ? 'Disable reminder' : 'Enable reminder'}
                            />
                            <div className="reminder-content">
                                <span className="reminder-title">{reminder.title}</span>
                                <span className="reminder-meta">
                                    {formatTime(reminder.time)} • {reminder.frequency}
                                </span>
                            </div>
                            <button
                                className="reminder-delete"
                                onClick={() => handleDelete(reminder._id)}
                                aria-label="Delete reminder"
                            >
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="empty-state">No reminders yet. Create one to stay on track!</p>
            )}
        </div>
    );
};

export default ReminderWidget;
