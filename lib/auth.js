export const USERS = [
  {
    id: 'admin-1',
    name: 'Kenneth Daniels',
    email: 'admin@omnexis.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'inspector-1',
    name: 'Jake Morrison',
    email: 'inspector@omnexis.com',
    password: 'inspector123',
    role: 'inspector',
  },
  {
    id: 'inspector-2',
    name: 'Sarah Nguyen',
    email: 'inspector2@omnexis.com',
    password: 'inspector123',
    role: 'inspector',
  },
  {
    id: 'owner-1',
    name: 'Pacific Cargo Ltd',
    email: 'owner@omnexis.com',
    password: 'owner123',
    role: 'owner',
    ownerId: 'owner-1',
  },
  {
    id: 'owner-2',
    name: 'Atlantic Shipping Co',
    email: 'owner2@omnexis.com',
    password: 'owner123',
    role: 'owner',
    ownerId: 'owner-2',
  },
]

export function findUser(email, password) {
  return USERS.find(u => u.email === email && u.password === password) ?? null
}

export function getUserById(id) {
  return USERS.find(u => u.id === id) ?? null
}

export const ROLE_HOME = {
  admin: '/admin',
  inspector: '/inspector',
  owner: '/owner',
  buyer: '/',
}
