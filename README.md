# vistula-task-manager-extended

## Student Information

- Student ID: 79838
- Course: Team Project – IT
- Version: 1.0.0

## Live Application

https://tatendamaravanyika79838.github.io/vistula-task-manager-extended/

## Project Description

This application is an advanced Task Manager developed using HTML, CSS, JavaScript and Supabase. It allows users to manage tasks, organize them into categories and track their completion status.

## Application Features

- Create, display, edit and delete tasks.
- Mark tasks as completed or incomplete.
- Create and display categories.
- Assign and change task categories.
- Filter tasks by category and completion status.
- Store data permanently in Supabase.

## Technologies Used

- HTML
- CSS
- JavaScript
- Git and GitHub
- GitHub Pages
- Supabase (PostgreSQL)
- Supabase REST API

## Database Structure

### Categories Table

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| name | TEXT | Category name |

### Tasks Table

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| title | TEXT | Task title |
| description | TEXT | Task description |
| completed | BOOLEAN | Completion status |
| category_id | BIGINT | Foreign key |

## Database Relationship

The categories and tasks tables have a one-to-many relationship. One category can contain multiple tasks, but each task belongs to one category.

The category_id foreign key in the tasks table references the id primary key in the categories table.

## REST API Examples

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /categories?select=* | Retrieve categories |
| POST | /categories | Create a category |
| GET | /tasks?select=*,categories(name) | Retrieve tasks with category names |
| GET | /tasks?category_id=eq.1 | Filter tasks by category |
| GET | /tasks?completed=eq.false | Retrieve incomplete tasks |
| POST | /tasks | Create a task |
| PATCH | /tasks?id=eq.1 | Update a task |
| DELETE | /tasks?id=eq.1 | Delete a task |

Task IDs must correspond to existing database records.

## Database Security

Row Level Security is enabled on both tables. Policies allow the required REST API operations for the public demonstration application. Only demonstration data should be stored.

The application uses a public Supabase publishable key. No secret keys or database passwords are included.

## Team Collaboration

The statistics page and Pull Request contributions are pending.

- Partner's Pull Request: Pending
- My Pull Request in partner's repository: Pending

## Deployment

The application is hosted using GitHub Pages from the main branch.