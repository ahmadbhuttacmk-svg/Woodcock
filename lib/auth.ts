import { NextAuthOptions } from 'next-auth';

import CredentialsProvider from 'next-auth/providers/credentials';

import dbConnect from './mongodb';

import User from '../models/User';

import bcrypt from 'bcryptjs';

export const authOptions: NextAuthOptions = {

  providers: [

    CredentialsProvider({

      name: 'credentials',

      credentials: {

        username: { label: 'Username', type: 'text' },

        password: { label: 'Password', type: 'password' },

      },

      async authorize(credentials) {

        if (!credentials?.username || !credentials?.password) {

          return null;

        }

        await dbConnect();

        // Support login with either email or username
        const user = await User.findOne({ 
          $or: [
            { email: credentials.username },
            { username: credentials.username }
          ]
        });

        if (!user) {

          return null;

        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {

          return null;

        }

        return {

          id: user._id.toString(),

          email: user.email,

          name: user.username,

        };

      },

    }),

  ],

  session: {

    strategy: 'jwt',

  },

  pages: {

    signIn: '/login',

  },

};