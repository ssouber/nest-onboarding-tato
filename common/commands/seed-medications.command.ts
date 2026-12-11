import { Inject, Injectable } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';
import * as bcrypt from 'bcrypt';
import { appConfig, AppConfigType } from '@config/app.config';
import { User } from '@common/domains/users/domain/user.entity';
import { Role } from '@common/domains/users/domain/role.enum';
import { Medication } from '@common/domains/medications/domain/medication.entity';

interface DemoUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}

const DEMO_PATIENT: DemoUser = {
  name: 'Demo Patient',
  email: 'demo.patient@example.com',
  password: 'Password123!',
  role: Role.Patient,
};

const DEMO_ADMIN: DemoUser = {
  name: 'Demo Admin',
  email: 'demo.admin@example.com',
  password: 'Password123!',
  role: Role.Admin,
};

interface DemoMedication {
  name: string;
  rxcui: string | null;
  dosage: string;
  frequencyHours: number;
  startsInDays: number;
  endsInDays: number | null;
}

const DEMO_MEDICATIONS: DemoMedication[] = [
  {
    name: 'Metformin',
    rxcui: '6809',
    dosage: '850 mg',
    frequencyHours: 12,
    startsInDays: -90,
    endsInDays: null,
  },
  {
    name: 'Loratadine',
    rxcui: '28889',
    dosage: '10 mg',
    frequencyHours: 24,
    startsInDays: -10,
    endsInDays: 20,
  },
  {
    name: 'Ibuprofen',
    rxcui: '5640',
    dosage: '400 mg',
    frequencyHours: 8,
    startsInDays: -2,
    endsInDays: 5,
  },
  {
    name: 'Amoxicillin',
    rxcui: '723',
    dosage: '875 mg',
    frequencyHours: 12,
    startsInDays: -1,
    endsInDays: 9,
  },
  {
    name: 'Atorvastatin',
    rxcui: null,
    dosage: '20 mg',
    frequencyHours: 24,
    startsInDays: -200,
    endsInDays: null,
  },
  {
    name: 'Omeprazole',
    rxcui: null,
    dosage: '20 mg',
    frequencyHours: 24,
    startsInDays: -30,
    endsInDays: 30,
  },
  {
    name: 'Vitamin D3',
    rxcui: null,
    dosage: '1000 IU',
    frequencyHours: 24,
    startsInDays: -60,
    endsInDays: null,
  },
  {
    name: 'Amoxicillin',
    rxcui: '723',
    dosage: '500 mg',
    frequencyHours: 8,
    startsInDays: -120,
    endsInDays: -110,
  },
  {
    name: 'Prednisone',
    rxcui: null,
    dosage: '10 mg',
    frequencyHours: 24,
    startsInDays: -50,
    endsInDays: -45,
  },
  {
    name: 'Cetirizine',
    rxcui: null,
    dosage: '10 mg',
    frequencyHours: 24,
    startsInDays: -100,
    endsInDays: -70,
  },
  {
    name: 'Paracetamol',
    rxcui: null,
    dosage: '500 mg',
    frequencyHours: 6,
    startsInDays: -20,
    endsInDays: -15,
  },
  {
    name: 'Azithromycin',
    rxcui: null,
    dosage: '500 mg',
    frequencyHours: 24,
    startsInDays: -40,
    endsInDays: -37,
  },
];

@Command({
  name: 'seed:medications',
  description:
    'Create a demo patient with fake medications. Safe to run twice.',
})
@Injectable()
export class SeedMedicationsCommand extends CommandRunner {
  constructor(
    @Inject(appConfig.KEY)
    private readonly config: AppConfigType,
  ) {
    super();
  }

  async run(): Promise<void> {
    const patient = await this.findOrCreateUser(DEMO_PATIENT);
    const admin = await this.findOrCreateUser(DEMO_ADMIN);
    let created = 0;
    let skipped = 0;

    for (const demoMedication of DEMO_MEDICATIONS) {
      if (await this.shouldSkip(patient, demoMedication)) {
        skipped++;
        continue;
      }

      await this.createMedication(patient, demoMedication);
      created++;
    }

    console.log(`Demo admin ${admin.id} ready.`);
    console.log(
      `Demo patient ${patient.id} ready. Medications: ${created} created, ${skipped} already there.`,
    );
  }

  private async findOrCreateUser(demoUser: DemoUser): Promise<User> {
    const existing = await User.findOne({
      where: { email: demoUser.email },
      withDeleted: true,
    });

    if (existing) {
      return existing;
    }

    const user = new User();
    user.name = demoUser.name;
    user.email = demoUser.email;
    user.role = demoUser.role;
    user.password = await bcrypt.hash(
      demoUser.password,
      this.config.bcrypt.saltRounds,
    );
    await user.save();

    return user;
  }

  private async shouldSkip(
    patient: User,
    demoMedication: DemoMedication,
  ): Promise<boolean> {
    const alreadySeeded = await Medication.exists({
      where: {
        user_id: patient.id,
        name: demoMedication.name,
        dosage: demoMedication.dosage,
      },
      withDeleted: true,
    });

    if (alreadySeeded) {
      return true;
    }

    return (
      this.isActive(demoMedication) &&
      this.hasActiveMedicationNamed(patient.id, demoMedication.name)
    );
  }

  private async createMedication(
    patient: User,
    demoMedication: DemoMedication,
  ): Promise<void> {
    const medication = new Medication();
    medication.user_id = patient.id;
    medication.name = demoMedication.name;
    medication.rxcui = demoMedication.rxcui;
    medication.dosage = demoMedication.dosage;
    medication.frequency_hours = demoMedication.frequencyHours;
    medication.starts_on = this.daysFromToday(demoMedication.startsInDays);
    medication.ends_on =
      demoMedication.endsInDays === null
        ? null
        : this.daysFromToday(demoMedication.endsInDays);

    await medication.save();
  }

  private isActive(demoMedication: DemoMedication): boolean {
    return demoMedication.endsInDays === null || demoMedication.endsInDays >= 0;
  }

  private hasActiveMedicationNamed(
    userId: number,
    name: string,
  ): Promise<boolean> {
    return Medication.createQueryBuilder('medication')
      .where('medication.user_id = :userId', { userId })
      .andWhere('LOWER(medication.name) = LOWER(:name)', { name })
      .andWhere(
        '(medication.ends_on IS NULL OR medication.ends_on >= CURRENT_DATE)',
      )
      .getExists();
  }

  private daysFromToday(days: number): string {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);

    return date.toISOString().slice(0, 10);
  }
}
