const { client } = require("./client.js");

/**
 * Get a user object
 * @param {string} userOrEmail id of the user or email
 * @returns 
*/
async function getUser(userOrEmail) {
  try {
    const { data, error } = await client
      .from('Users')
      .select('*')
      .eq('id', userOrEmail)
      .single();

    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    try {
      const { data, error } = await client
        .from('Users')
        .select('*')
        .eq('email', userOrEmail)
        .single();

      if (error) {
        throw error;
      }
      return data;
    } catch (error) {
      throw error;
    }
  }
}

/**
 * Get all users
 * @returns 
*/
async function getUsers() {
  const { data, error } = await client
    .from('Users')
    .select('*');

  if (error) {
    throw error;
  }
  return data.map(user => new User(user.id, user.email, user.username));
}

/**
 * Create a new user
 * @param {Object} userObject user object
 * @returns 
 */
async function createUser(userObject) {
  const { data, error } = await client
    .from('Users')
    .insert([{ ...userObject }])
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Update a user
 * @param {string} userId id of the user
 * @param {Object} userObject user object
 * @returns user object 
 */
async function updateUser(userId, userObject) {
  const { data, error } = await client
    .from('Users')
    .update({ ...userObject })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Delete a user
 * @param {string} userId id of the user
 * @returns user object 
 */
async function deleteUser(userId) {
  const { data, error } = await client
    .from('Users')
    .delete()
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

module.exports = {
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser
};

