import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

// Mock fetch function
const fetchTodos = async () => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  return [
    { id: 1, title: 'Learn TanStack Router', completed: true },
    { id: 2, title: 'Implement router context', completed: true },
    { id: 3, title: 'Add TanStack Query integration', completed: false },
    { id: 4, title: 'Create example routes', completed: false },
  ]
}

export const Route = createFileRoute('/todos')({
  component: TodosComponent,
  loader: async ({ context }) => {
    // Use the queryClient from context to prefetch data
    await context.queryClient.ensureQueryData({
      queryKey: ['todos'],
      queryFn: fetchTodos,
    })
    return {}
  },
})

function TodosComponent() {
  const { data: todos, isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  })

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg">Loading todos...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-red-600">
          Error loading todos: {error.message}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Todos</h1>
      <div className="space-y-2">
        {todos?.map((todo) => (
          <div
            key={todo.id}
            className={`p-4 border rounded-lg ${
              todo.completed
                ? 'bg-green-50 border-green-200'
                : 'bg-yellow-50 border-yellow-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div
                className={`w-4 h-4 rounded-full ${
                  todo.completed ? 'bg-green-500' : 'bg-yellow-500'
                }`}
              />
              <span
                className={`${
                  todo.completed ? 'line-through text-gray-500' : ''
                }`}
              >
                {todo.title}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}